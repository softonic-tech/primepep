import { Tema,useTema } from '@/Tema'
export default function LanguageDropdown(_: {variant?:string;className?:string}) {return <div className="prime" data-tema={useTema()}><Tema/></div>}
