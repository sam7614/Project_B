import { createRequire } from 'node:module';
import { resolve } from 'node:path';

export const genId='onnx-community/Qwen2.5-0.5B-Instruct';
export const genRevision='22942cb7d7ba4cc81bb4673549ca4d4614469b5e';

const number='(?:-1|[0-9]|[1-9][0-9])';
const refs='(?:0|[1-9][0-9]?(?:,[1-9][0-9]?){0,11})';
const fields=[['P'],['PASS','FAIL','HOLD'],['-1',...Array.from({length:100},(_,i)=>String(i))],
  ['-1',...Array.from({length:100},(_,i)=>String(i))],['0','1','2','3','4']];
const line=new RegExp('^[PQ] (?:PASS|FAIL|HOLD) '+number+' '+number+' [0-4] '+refs+'$','u');
function validPrefix(text) {
  const lines=text.split('\n');
  if(lines.length>2 || (lines.length===2&&!line.test(lines[0]))) return false;
  const parts=lines.at(-1).split(' ');
  if(parts.length>6 || (parts[0]!=='' && parts[0]!==['P','Q'][lines.length-1])) return false;
  for(let i=1;i<Math.min(parts.length-1,5);i++) if(!fields[i].includes(parts[i])) return false;
  const last=parts.at(-1);
  return parts.length===1 || (parts.length<=5 ?
    fields[parts.length-1].some(v=>v.startsWith(last)) :
    (/^(?:0|[1-9][0-9]?(?:,[1-9][0-9]?){0,11},?)?$/u.test(last)&&last.split(',').length<=12));
}
export async function createGenerator(runtime) {
  const { pipeline,LogitsProcessorList } = createRequire(resolve(runtime,'package.json'))('@huggingface/transformers');
  const generator=await pipeline('text-generation',genId,{device:'cpu',dtype:'q4',revision:genRevision,
    session_options:{intraOpNumThreads:6,interOpNumThreads:1}});
  const {tokenizer,model}=generator;
  const fragments=new Map();
  for (const str of ['P','Q','F','U',' P',' Q',' F',' U','PASS','FAIL','HOLD',' PASS',' FAIL',' HOLD','ASS','AIL','OLD','H',' H','OL','LD','O','L','D','A','I','S',' ', '\n',',','-',...Array.from({length:10},(_,i)=>String(i))]) {
    const ids=tokenizer.encode(str,{add_special_tokens:false});
    if(ids.length===1) fragments.set(ids[0],str);
  }
  const eos=tokenizer.encode('<|im_end|>',{add_special_tokens:false})[0];
  const promptTokens=messages=>tokenizer.apply_chat_template(messages,{add_generation_prompt:true,tokenize:false});
  return {
    backend:'ONNX CPU',
    tokenCount:text=>tokenizer.encode(text,{add_special_tokens:false}).length,
    promptTokens,
    async generate(prompt,maxTokens) {
      const input=tokenizer(prompt,{add_special_tokens:false});
      const offset=input.input_ids.dims[1];
      const processors=new LogitsProcessorList();
      processors.push((ids,logits)=>{
        const prefix=ids[0].slice(offset).map(id=>fragments.get(Number(id))??'').join('');
        const allowed=[...fragments].filter(([,s])=>validPrefix(prefix+s)).map(([id])=>id);
        if(prefix.includes('\n')&&line.test(prefix.split('\n')[1])) allowed.push(eos);
        const keep=allowed.map(i=>logits.data[i]);
        logits.data.fill(-Infinity);
        allowed.forEach((id,i)=>{logits.data[id]=keep[i];});
        return logits;
      });
      const tokens=await model.generate({...input,max_new_tokens:maxTokens,do_sample:false,logits_processor:processors});
      return tokenizer.decode(tokens.tolist()[0].slice(offset),{skip_special_tokens:true});
    },
    dispose:()=>model.dispose(),
  };
}
