import re, os, asyncio, edge_tts

html = open('index.html', encoding='utf-8').read()
os.makedirs('audio', exist_ok=True)
kaam = []

# DATA वाले हिस्से: vyanjan, swar, matra, count, abc, art
for mode in ['vyanjan','swar','matra','count','abc','art']:
    m = re.search(mode + r':\s*\[(.*?)\n\],', html, re.S)
    if not m: continue
    naam = re.findall(r'voice:"([^"]+)"', m.group(1))
    for i, n in enumerate(naam, 1):
        kaam.append((f'{mode}-{i:03d}', n + ' बनाओ'))

# रंग, पेंसिल, रबर, डिज़ाइन
for naam_list, prefix in [('colorNames','rang'),('sizeNames','pencil'),
                          ('eraserNames','rubber'),('patternNames','design')]:
    m = re.search(naam_list + r'\s*=\s*\[(.*?)\];', html, re.S)
    if not m: continue
    naam = re.findall(r'"([^"]+)"', m.group(1))
    for i, n in enumerate(naam, 1):
        kaam.append((f'{prefix}-{i:03d}', n))

# संदेश
sandesh = [
 'पेज़ साफ़ हो गया',
 'इस मोड की सभी ड्राइंग मिटाने के लिए YES लिखिए',
 'कृपया YES लिखें',
 'इस मोड की सभी ड्राइंग साफ़ हो गई',
 'क्लियर रद्द कर दिया गया',
 'सहायता हेतु हेल्प बटन को मिनिमम दस सेकंड तक दबाकर रखें',
 'छह','सात','आठ','नौ','दस। अब बटन छोड़ दें',
 'रबड़ बंद हो गया',
]
for i, n in enumerate(sandesh, 1):
    kaam.append((f'msg-{i:03d}', n))

# ङ और ञ अकेले गलत बोलता है, इसलिए ऐसे लिखो
kaam = [(f, 'अङ बनाओ' if f == 'vyanjan-005' else
            'अञ बनाओ' if f == 'vyanjan-010' else b) for f, b in kaam]

print('कुल फाइलें:', len(kaam))

async def banao():
    for file_naam, bolna in kaam:
        rasta = f'audio/{file_naam}.mp3'
        if os.path.exists(rasta) and file_naam not in ('vyanjan-005','vyanjan-010'):
            continue
        tts = edge_tts.Communicate(bolna, 'hi-IN-SwaraNeural', rate='-10%')
        await tts.save(rasta)
        print(file_naam, bolna)

asyncio.run(banao())
