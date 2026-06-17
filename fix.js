const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else { 
      if (file.endsWith('.tsx') || file.endsWith('.ts')) results.push(file);
    }
  });
  return results;
}

const files = walk('c:/Users/rutik/multiplayer/client/src');
files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  // Replace imports
  content = content.replace(/import React from 'react';/g, "import * as React from 'react';");
  content = content.replace(/import React, \{/g, "import * as React from 'react';\nimport {");
  
  // Fix specific any types if they don't have interfaces
  if (f.endsWith('Podium.tsx') && content.includes('export const Podium = ({ players, cars, myId })')) {
    content = content.replace('export const Podium = ({ players, cars, myId }) => {', `interface PodiumProps { players: any; cars: any; myId: string; }\nexport const Podium: React.FC<PodiumProps> = ({ players, cars, myId }) => {`);
  }
  if (f.endsWith('CarCard.tsx') && content.includes('export const CarCard = ({ car, isSelected, onSelect })')) {
    content = content.replace('export const CarCard = ({ car, isSelected, onSelect }) => {', `interface CarCardProps { car: any; isSelected: boolean; onSelect: any; }\nexport const CarCard: React.FC<CarCardProps> = ({ car, isSelected, onSelect }) => {`);
  }
  if (f.endsWith('Countdown.tsx') && content.includes('export const Countdown = ({ onComplete, playBeep })')) {
    content = content.replace('export const Countdown = ({ onComplete, playBeep }) => {', `interface CountdownProps { onComplete: any; playBeep: any; }\nexport const Countdown: React.FC<CountdownProps> = ({ onComplete, playBeep }) => {`);
  }
  if (f.endsWith('GlassCard.tsx') && content.includes('export const GlassCard = ({ children, className = \'\' })')) {
    content = content.replace('export const GlassCard = ({ children, className = \'\' }) => {', `interface GlassCardProps { children: any; className?: string; }\nexport const GlassCard: React.FC<GlassCardProps> = ({ children, className = '' }) => {`);
  }
  
  fs.writeFileSync(f, content);
});
console.log('Fixes applied.');
