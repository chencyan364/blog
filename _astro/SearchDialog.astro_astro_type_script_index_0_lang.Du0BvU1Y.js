var e=document.getElementById(`search-dialog`),t=document.getElementById(`search-dialog-panel`),n=document.getElementById(`search-close-btn`),r=document.getElementById(`search-input`),i=document.getElementById(`search-results`);if(e&&r&&i){let a=e.dataset.indexUrl||`/blog/search.json`,o=null,s=-1;e.addEventListener(`click`,n=>{t&&!t.contains(n.target)&&e.close()});async function c(){if(o)return o;i.innerHTML=`<div class="py-10 px-6 text-center text-sm text-stone-500 dark:text-stone-400">正在读取检索索引…</div>`;try{let e=await fetch(a);if(!e.ok)throw Error(`index fetch failed`);return o=await e.json()}catch{return i.innerHTML=`<div class="py-10 px-6 text-center text-sm text-stone-500 dark:text-stone-400">索引读取失败，请稍后重试。</div>`,[]}}function l(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`)}function u(e,t){let n=l(e);for(let e of t){if(!e)continue;let t=e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`);n=n.replace(RegExp(`(${t})`,`gi`),`<mark class="search-result-mark">$1</mark>`)}return n}function d(){Array.from(i.querySelectorAll(`[data-search-item]`)).forEach((e,t)=>{let n=t===s;e.setAttribute(`aria-selected`,String(n)),e.classList.toggle(`bg-stone-200/50`,n),e.classList.toggle(`dark:bg-stone-800/50`,n)})}function f(e,t,n){s=e.length>0?0:-1,i.innerHTML=e.length===0?`<div class="py-12 px-6 text-center text-sm text-stone-500 dark:text-stone-400">${n.trim()?`未找到与「${l(n.trim())}」相关的随笔。`:`当前暂无可检索的随笔。`}</div>`:e.slice(0,12).map((e,n)=>`
          <a
            data-search-item
            href="${l(e.url)}"
            role="option"
            aria-selected="${n===0?`true`:`false`}"
            class="w-full px-5 py-4 text-left hover:bg-stone-200/50 dark:hover:bg-stone-800/50 transition-colors flex items-center justify-between gap-4 block ${n===0?`bg-stone-200/50 dark:bg-stone-800/50`:``}"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-2 text-xs font-mono-tabular text-stone-500 dark:text-stone-400">
                <span>${l(e.date)}</span>
                <span aria-hidden="true">·</span>
                <span>${l(e.category)}</span>
              </div>
              <p class="mt-1 font-display text-base font-medium text-stone-900 dark:text-[#ECE9E1] truncate">
                ${u(e.title,t)}
              </p>
              <p class="mt-0.5 text-xs text-stone-500 dark:text-stone-400 line-clamp-1">
                ${u(e.description,t)}
              </p>
            </div>
            <svg aria-hidden="true" class="w-4 h-4 text-stone-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
            </svg>
          </a>
        `).join(``)}function p(e){if(!o)return;let t=e.trim();if(!t){f(o.slice(0,10),[],e);return}let n=t.toLowerCase().split(/\s+/).filter(Boolean);f(o.map(e=>{let t=e.title.toLowerCase(),r=e.description.toLowerCase(),i=e.category.toLowerCase(),a=e.tags.join(` `).toLowerCase(),o=e.content.toLowerCase(),s=0;for(let c of n)if(t.includes(c))s+=6;else if(a.includes(c)||i.includes(c))s+=4;else if(r.includes(c))s+=3;else if(o.includes(c))s+=1;else return{item:e,score:0};return{item:e,score:s}}).filter(e=>e.score>0).sort((e,t)=>t.score-e.score).map(e=>e.item),n,e)}async function m(){e.open||e.showModal(),r.value=``,setTimeout(()=>r.focus(),30),await c(),p(r.value)}document.addEventListener(`click`,e=>{e.target?.closest(`[data-open-search]`)&&m()}),n?.addEventListener(`click`,()=>e.close()),r.addEventListener(`input`,()=>p(r.value));let h=null;r.addEventListener(`compositionend`,e=>{h=e.timeStamp}),r.addEventListener(`keydown`,e=>{if(e.isComposing||h!==null&&Math.abs(e.timeStamp-h)<50)return;let t=Array.from(i.querySelectorAll(`[data-search-item]`));t.length!==0&&(e.key===`ArrowDown`?(e.preventDefault(),s=(s+1)%t.length,d(),t[s]?.scrollIntoView({block:`nearest`})):e.key===`ArrowUp`?(e.preventDefault(),s=(s-1+t.length)%t.length,d(),t[s]?.scrollIntoView({block:`nearest`})):e.key===`Enter`&&s>=0&&t[s]&&(e.preventDefault(),window.location.href=t[s].href))}),window.addEventListener(`keydown`,e=>{let t=e.target,n=t?.tagName===`INPUT`||t?.tagName===`TEXTAREA`||t?.isContentEditable,r=!!document.querySelector(`dialog[open]`);((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()===`k`||e.key===`/`&&!n&&!r)&&(e.preventDefault(),m())})}