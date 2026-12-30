// An absent flag keeps static visits offline. An empty one uses the same host.
export function guestbook(el) {
  const origin = document.documentElement.dataset.guestbook;
  if (origin === undefined) return;
  const section = document.createElement('section');
  section.className = 'guestbook';
  section.innerHTML = `<h3>Station guestbook</h3>
    <p>What should we keep for the next eight centuries?</p>
    <form>
      <label>Public message · 160 characters
        <textarea maxlength="160" rows="3" required></textarea>
      </label>
      <p class="small">Only this message goes to the museum for review. Approved messages appear here anonymously. Please leave out personal details.</p>
      <button class="run" type="submit">Submit for public display</button>
      <p role="status"></p>
    </form>
    <h3>From earlier visitors</h3>
    <div class="guest-entries"></div>`;
  el.append(section);
  const form=section.querySelector('form'), input=form.querySelector('textarea');
  const button=form.querySelector('button'), result=form.querySelector('[role=status]');
  const list=section.querySelector('.guest-entries');
  const controller = new AbortController();
  const url = new URL('api/guestbook', origin || document.baseURI);
  const options = {signal:controller.signal,mode:origin ? 'cors' : 'same-origin',
    credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'};

  async function read() {
    list.textContent='Opening the book…';
    try {
      const response=await fetch(url,options);
      if (!response.ok) throw new Error();
      const {entries}=await response.json();
      list.replaceChildren();
      for (const message of entries) {
        const note = document.createElement('blockquote');
        note.textContent = message;
        list.append(note);
      }
      if (!entries.length) list.textContent='The first page is waiting for a visitor.';
    } catch {
      list.textContent='The book is offline. Your ticket is still available.';
    }
  }
  read();
  form.onsubmit=async e=>{
    e.preventDefault();
    if (button.disabled) return;
    const message=input.value.trim();
    if (!message) { result.textContent='Please write a message first.'; input.focus(); return; }
    button.disabled=true; input.readOnly=true;
    result.textContent='Sending to the curator…';
    try {
      const response=await fetch(url,{...options,method:'POST',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});
      if (response.status===429) result.textContent='The book is busy. Please wait ten minutes before trying again.';
      else if (response.status===400) result.textContent='Please use plain text of up to 160 characters.';
      else if (response.status===202) {
        input.value='';
        result.textContent='Received. Your message is waiting for a curator to review it.';
      } else throw new Error();
    } catch {
      result.textContent='Could not confirm delivery. Your text is still here.';
    } finally {
      button.disabled=false; input.readOnly=false;
    }
  };
  return ()=>controller.abort();
}
