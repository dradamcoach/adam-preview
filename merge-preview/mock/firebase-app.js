const apps=[];export function initializeApp(c,n){const a={name:n||'[DEFAULT]',options:c||{}};apps.push(a);return a;}
export function getApps(){return apps.slice();}export function getApp(){return apps[0]||initializeApp({});}
