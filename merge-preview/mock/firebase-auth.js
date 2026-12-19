const P=new URLSearchParams(location.search);
const email=P.get('as')||'';
const user=email?{email,emailVerified:true,uid:'u_'+email,displayName:P.get('name')||'',getIdToken:async()=>'x',providerData:[]}:null;
const auth={currentUser:user};
export function getAuth(){return auth;}
export function onAuthStateChanged(a,cb){setTimeout(()=>cb(user),30);return()=>{};}
const no=async()=>{throw Object.assign(new Error('preview'),{code:'auth/preview'});};
export const signInWithEmailAndPassword=no,createUserWithEmailAndPassword=no,signInWithPopup=no,signInWithRedirect=no,signInWithCredential=no;
export async function signOut(){} export async function sendEmailVerification(){} export async function sendPasswordResetEmail(){}
export class GoogleAuthProvider{static credential(){return{};} addScope(){} setCustomParameters(){}}
