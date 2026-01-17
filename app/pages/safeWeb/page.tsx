'use client';
import { useState } from 'react';
import SiweNavBar from '@/app/components/SiweNavBar';

export default function App() {
    const [evalStr, setEvalStr] = useState('')
    const injectHtml = () => {
        const scriptTag = document.createElement('script');
        scriptTag.src = 'http://localhost:3000/api/xss'; // 执行脚本，改脚本里可以完成Xss攻击逻辑

        const ab: any = document.getElementById('innerHtmlId');
        ab.appendChild(scriptTag);
    }

    const onWrite = () =>{
        document.write('<script src="http://localhost:3000/api/xss"></script>');
    }
    
    const onEval = () =>{
        /*
        例如输入：
        1、fetch('http://localhost:3000/api/xss')
        2、alert('some bad message')
        **/
        eval('(' + evalStr + ')');
    }
    return (
        <div className="space-y-2  ml-4">
            <SiweNavBar />
            <h2 className="text-blue-400">XSS（跨站脚本攻击）</h2>
            <div className="mb-40">
                <h3>appendChild || innerHtml方法</h3>
                <div id="innerHtmlId"></div>
                <button className="bg-blue-500 px-2 py-4 text-sm" onClick={injectHtml}>注入html</button>
            </div>
            <div className="mb-40">
                <h3>document.write()方法</h3>
                <button className="bg-blue-500 px-2 py-4 text-sm" onClick={onWrite}>注入html</button>
            </div>
            <div className="mb-40">
                <h3>eval()方法</h3>
                <input className="bg-blue-500 border-red-500 rounded-lg w-150 h-10" onChange={(e)=>{setEvalStr(e.target.value)}}/>
                <button className="bg-blue-500 px-2 py-4 text-sm ml-4" onClick={onEval}>注入html</button>
            </div>
        </div>
    );
}
