import {useLayoutEffect,useRef,useState} from 'react'
import {flushSync} from 'react-dom'
import {createRoot} from 'react-dom/client'
import {GlassButton,GlassInput,GlassSegmented,GlassSwitch,GlassCard} from '@zakisheriff/liquid-glass'
import '@zakisheriff/liquid-glass/styles.css'
import './layout.css'

type Model = {
  state:{language:string;topic:string;query:string}
  t:(en:string,ar:string)=>string
  apply:(key:string,value:string,scroll:boolean)=>void
  reset:()=>void
  search:(value:string)=>void
  onlyX100:boolean
}
const keys=['','AITrending','AIReleases','Research']
function SymbolIcon({close=false}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
    <path d={close?'M6 6l12 12M18 6L6 18':'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'}/>
  </svg>
}
function ReaderBar({model}:{model:Model}){
  const {state,t,apply,reset,search,onlyX100}=model
  const [finding,setFinding]=useState(false)
  const wrapper=useRef<HTMLElement>(null)
  const input=useRef<HTMLInputElement>(null)
  const opener=useRef<HTMLButtonElement>(null)
  // The library computes pointer positions from the left edge of the track.
  const order=state.language==='ar'?[3,2,1,0]:[0,1,2,3]
  const labels=[t('All','الكل'),t('Trending','المتداول'),t('Releases','إصدارات'),t('Research','أبحاث')]
  const choose=(index:number)=>{
    const key=keys[order[index]]
    if(onlyX100){location.assign('/?lang='+state.language+'&topic='+key);return}
    if(key)apply('topic',key,false);else reset()
  }
  function dismiss(){
    setFinding(false)
    if(state.query)search('')
    requestAnimationFrame(()=>opener.current?.focus({preventScroll:true}))
  }
  useLayoutEffect(()=>{
    const away=(event:PointerEvent)=>{
      if(!state.query&&!wrapper.current?.contains(event.target as Node))setFinding(false)
    }
    document.addEventListener('pointerdown',away)
    return ()=>document.removeEventListener('pointerdown',away)
  },[state])
  useLayoutEffect(()=>{
    const clear=wrapper.current?.querySelector('.lg-input__clear')
    clear?.setAttribute('aria-label',t('Clear','مسح البحث'))
  })
  return <nav className="readerBar" ref={wrapper} aria-label={t('Browse signals','تصفح الإشارات')}
    onKeyDown={e=>{if(e.key==='Escape'&&finding){e.preventDefault();dismiss()}}}>
    <div className="readerTopics" hidden={finding}>
      <div dir="ltr" className="readerTrack">
        <GlassSegmented options={order.map(i=>labels[i])} value={order.indexOf(Math.max(0,keys.indexOf(state.topic)))}
          aria-label={t('Browse signals','تصفح الإشارات')} onChange={choose}/>
      </div>
      <GlassButton id="findOpen" type="button" variant="glass" icon={<SymbolIcon/>} ref={opener}
        aria-label={t('Search','بحث')} aria-controls="search" aria-expanded={finding}
        onClick={()=>{setFinding(true);input.current?.focus({preventScroll:true})}}/>
    </div>
    <div className="readerFind" data-open={finding}>
      <GlassInput ref={input} type="search" id="search" value={state.query} onFocus={()=>setFinding(true)}
        placeholder={t('Search AIbrief...','ابحث في إحاطة...')} aria-label={t('Search intelligence','ابحث في الإحاطة')}
        onChange={e=>search(e.currentTarget.value)} onClear={()=>search('')}/>
      <GlassButton id="findClose" type="button" variant="glass" icon={<SymbolIcon close/>} tabIndex={finding?0:-1}
        aria-label={t('Close search','إغلاق البحث')} onClick={dismiss}/>
    </div>
  </nav>
}

function mount(slot:HTMLElement,model:Model){
  const root=createRoot(slot)
  const update=()=>flushSync(()=>root.render(<ReaderBar model={model}/>))
  update()
  return update
}

function preferences(slot:HTMLElement,rail:HTMLElement,labels:string[]){
  const root=createRoot(slot)
  function Preferences(){
    const [clear,setClear]=useState(rail.classList.contains('clear'))
    const [focus,setFocus]=useState(rail.classList.contains('focus'))
    return <GlassCard variant="clear" padding="12px" radius="18px" tint="rgba(20,28,32,.18)">
      <small>{labels[0]}</small>
      <div className="choice"><span>{labels[1]}</span>
        <GlassSwitch id="clearGlass" aria-label={labels[1]} tint="#bc965f" checked={clear}
          onChange={checked=>{rail.classList.toggle('clear',checked);flushSync(()=>setClear(checked))}}/>
      </div>
      <div className="choice"><span>{labels[2]}</span>
        <GlassSwitch id="focusMode" aria-label={labels[2]} tint="#bc965f" checked={focus}
          onChange={checked=>{rail.classList.toggle('focus',checked);flushSync(()=>setFocus(checked))}}/>
      </div>
    </GlassCard>
  }
  flushSync(()=>root.render(<Preferences/>))
  return ()=>root.unmount()
}
Object.assign(window,{ihataGlass:{mount,preferences}})
