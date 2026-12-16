"""Motori degli avversari: versione leggera delle serie di campioni (snd/rivali_*.wav, circa 0,9 MB l'una invece di 4,2).

Uso:  .venv/bin/python strumenti/crea_serie_rivali.py      (dopo crea_serie.py)
Un motore sentito da fuori e da lontano perde gli acuti: bastano 24000 numeri al secondo invece di 48000, e un gradino di giri su due.
Il ricampionamento passa dalle frequenze (FFT): un pezzo si ripete in tondo, quindi così il giro si chiude senza scalino, cioè senza clic.
"""
import json, os, struct
import numpy as np
SND=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'snd')
for nome in ('quattro','sei'):
    b=open(os.path.join(SND,f'serie_{nome}.wav'),'rb').read(); p=12; info=dati=None
    while p+8<=len(b):
        t=b[p:p+4]; L=struct.unpack('<I',b[p+4:p+8])[0]
        if t==b'moto': info=json.loads(b[p+8:p+8+L])
        if t==b'data': dati=np.frombuffer(b[p+8:p+8+(L&~1)],dtype='<i2').astype(float)
        p+=8+L+(L&1)
    giri=sorted({q['giri'] for q in info['pezzi']})[::2]; giri=[g for g in giri if g<8500]; pezzi=[]; out=[]; da=0
    for q in info['pezzi']:
        if q['giri'] not in giri: continue
        x=dati[q['da']:q['da']+q['n']]; m=q['n']//2; y=np.fft.irfft(np.fft.rfft(x)[:m//2+1],m)*m/q['n']
        pezzi.append({'giri':q['giri'],'gas':q['gas'],'cicli':q['cicli'],'da':da,'n':m}); out.append(y); da+=m
    d=np.clip(np.concatenate(out),-32768,32767).round().astype('<i2').tobytes(); j=json.dumps({'versione':1,'nome':info['nome'],'cil':info['cil'],'pezzi':pezzi}).encode(); j+=b' '*(len(j)&1)
    blocco=lambda t,c: t+struct.pack('<I',len(c))+c
    corpo=b'WAVE'+blocco(b'fmt ',struct.pack('<HHIIHH',1,1,24000,48000,2,16))+blocco(b'moto',j)+blocco(b'data',d)
    f=os.path.join(SND,f'rivali_{nome}.wav'); open(f,'wb').write(blocco(b'RIFF',corpo)); print(f, f'{len(corpo)/1e6:.2f} MB', len(giri),'gradini')
