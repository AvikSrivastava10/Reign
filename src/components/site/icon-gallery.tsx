"use client";
import { useState } from "react";
import { ArrowUpRight, ArrowRight, ArrowDown, Check, X, Plus, Minus, Search, Menu, Settings, Heart, Star, Sparkles, Zap, Crown, Shield, Box, Layers, Globe, Code, Copy, Download, Upload, ExternalLink, Mail, Bell, User, Home, Calendar, Clock, Eye, Lock } from "lucide-react";
const icons = { ArrowUpRight, ArrowRight, ArrowDown, Check, X, Plus, Minus, Search, Menu, Settings, Heart, Star, Sparkles, Zap, Crown, Shield, Box, Layers, Globe, Code, Copy, Download, Upload, ExternalLink, Mail, Bell, User, Home, Calendar, Clock, Eye, Lock };
export function IconGallery() {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Select an icon to copy its React import.");
  const matches = Object.entries(icons).filter(([name]) => name.toLowerCase().includes(query.toLowerCase()));
  async function copy(name: string) {
    try { await navigator.clipboard.writeText(`import { ${name} } from "lucide-react";`); setMessage(`${name} import copied.`); }
    catch { setMessage("Clipboard unavailable. Import the icon by name from lucide-react."); }
  }
  return <><label className="sr-only" htmlFor="icon-search">Search icons</label><input className="icon-search" id="icon-search" type="search" placeholder="Search icons" value={query} onChange={event => setQuery(event.target.value)} /><p className="icon-feedback" role="status">{message}</p><div className="icon-grid">{matches.map(([name, Icon]) => <button className="icon-tile" type="button" key={name} onClick={() => copy(name)} aria-label={`Copy ${name} import`}><Icon size={26} strokeWidth={1.5} aria-hidden="true" /><span>{name}</span></button>)}</div>{matches.length === 0 && <p className="asset-intro">No icons match your search. Try another name.</p>}</>;
}
