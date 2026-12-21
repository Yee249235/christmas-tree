// Capture the unfilled document while the parser is still in the main script.
// The export inserts only explicit fields and composited JPEGs, never the live editor.
const parcelNode=document.getElementById('parcelData'); // absent in the 小红书 build (no inline <script> allowed there)
const received=parcelNode?JSON.parse(parcelNode.textContent):null;
if(parcelNode)parcelNode.textContent='null';
// 小红书小工具 container (window.xhs.miniTool is injected by the app); the same file also runs in normal browsers
const XHS=!!(window.xhs&&window.xhs.miniTool);
const cleanPage='<!doctype html>\n'+document.documentElement.outerHTML;
const author=/*AUTHOR*/;
