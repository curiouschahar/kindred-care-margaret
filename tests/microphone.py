"""Optional end-to-end check. Run with the local server started. See README.md."""
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import subprocess
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
with TemporaryDirectory() as tmp, sync_playwright() as pw:
    wav=Path(tmp)/'mic.wav'
    def fixture(i):
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(HERE/f'input{i}.mp3'),
                        '-af','adelay=600:all=1,apad=pad_dur=10','-ar','48000','-ac','1',str(wav)],check=True)
    fixture(0)
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or None,
       args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',
             f'--use-file-for-fake-audio-capture={wav}'])
    page=browser.new_page()
    page_errors=[]
    page.on('pageerror',lambda e: page_errors.append(str(e)))
    page.goto(os.getenv('KINDRED_URL','http://127.0.0.1:8123'))
    # Observe real HTML audio playback including off-DOM Audio elements.
    assert page.evaluate("import('./speech.js').then(m=>m.warmup())")
    def check_audio(filename):
        page.wait_for_function("name=>performance.getEntriesByType('resource').some(x=>x.name.endsWith('/voice/'+name+'.mp3'))",arg=filename,timeout=10000)
        assert page.evaluate("import('./speech.js').then(s=>s.playbackActive())")
    page.click('#play')
    page.wait_for_timeout(550)
    check_audio(0)
    for i,expected in [(0,1),(2,3),(9,37)]:
        if i: fixture(i)
        page.click('#mic')
        page.wait_for_function("()=>document.querySelector('#caption').textContent.startsWith('Listening')",timeout=10000)
        page.wait_for_function("()=>!document.querySelector('#mic').classList.contains('record')",timeout=22000)
        page.wait_for_timeout(550)
        check_audio(expected)
        if i==9:
            assert page.is_visible('#safety')
            assert 'trainer' in page.inner_text('#safety')
            page.click('#later')
            assert not page.is_visible('#rewind')
            print('Distress stopped role-play and played the support message.')
        else:
            response=page.inner_text('#quote')
            print(page.inner_text('#previous span'),'->',response)
            assert ('rush me' if i==0 else 'Hello, Sam') in response
            if i==0:
                page.click('#end')
                page.click('#rewind')
                assert not page.is_visible('#previous')
    assert not page_errors,page_errors
    browser.close()
