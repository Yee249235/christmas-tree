// Capture the unfilled document while the parser is still in the main script.
// The export inserts only explicit fields and composited JPEGs, never the live editor.
const parcelNode=document.getElementById('parcelData');
const received=JSON.parse(parcelNode.textContent);
parcelNode.textContent='null';
const cleanPage='<!doctype html>\n'+document.documentElement.outerHTML;
const author=/*AUTHOR*/;
