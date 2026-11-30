#!/usr/bin/env python3
"""Generate the FlashAI judge pitch. Requires reportlab; run: python3 pitch_deck.py"""
from reportlab.lib import colors
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether
from xml.sax.saxutils import escape

OUT='pitch_deck.pdf'
W,H=landscape(A4)
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='KickerF',fontName='Helvetica-Bold',fontSize=10,leading=14,textColor=colors.HexColor('#3565de'),spaceAfter=10))
styles.add(ParagraphStyle(name='TitleF',fontName='Helvetica-Bold',fontSize=29,leading=34,textColor=colors.HexColor('#101d35'),spaceAfter=15))
styles.add(ParagraphStyle(name='BodyF',fontName='Helvetica',fontSize=14,leading=20,textColor=colors.HexColor('#293951'),spaceAfter=9))
styles.add(ParagraphStyle(name='SubF',fontName='Helvetica-Bold',fontSize=17,leading=22,textColor=colors.HexColor('#14284b'),spaceBefore=8,spaceAfter=9))
styles.add(ParagraphStyle(name='NoteF',fontName='Helvetica',fontSize=10,leading=14,textColor=colors.HexColor('#52637d')))
styles.add(ParagraphStyle(name='BulletF',parent=styles['BodyF'],leftIndent=15,firstLineIndent=-11,spaceAfter=7))

def P(t,style='BodyF'): return Paragraph(t,styles[style])
def bullets(items): return [P('&#8226; '+x,'BulletF') for x in items]
def page(k,t,items,note=None):
    result=[P(k,'KickerF'),P(t,'TitleF')]
    for heading,lines in items:
        result.append(P(heading,'SubF')); result.extend(bullets(lines))
    if note:
        result += [Spacer(1,5*mm),P(note,'NoteF')]
    return result+[PageBreak()]
def footer(c,doc):
    c.setStrokeColor(colors.HexColor('#dce4f0'));c.line(20*mm,16*mm,W-20*mm,16*mm)
    c.setFont('Helvetica',9);c.setFillColor(colors.HexColor('#667893'));c.drawString(20*mm,10*mm,'FLASHai  /  HACKATHON PITCH');c.drawRightString(W-20*mm,10*mm,str(doc.page))

def main():
    doc=SimpleDocTemplate(OUT,pagesize=(W,H),rightMargin=22*mm,leftMargin=22*mm,topMargin=18*mm,bottomMargin=22*mm,title='FlashAI: Pitch Deck',author='FlashAI')
    story=[Spacer(1,25*mm),P('VOICE-FIRST NEWS INTELLIGENCE','KickerF'),P('FlashAI: Pitch Deck','TitleF'),P('Understand the news in your language. Ask a follow-up. Hear a source-grounded answer.','BodyF'),Spacer(1,12*mm),P('Hackathon judges  |  Product, market, technology and launch','NoteF'),PageBreak()]
    story+=page('01 / PROBLEM & SOLUTION','News should be understandable and accessible',[('The problem',['Readers navigating English-first news face language and accessibility barriers; busy users struggle to follow developing stories.','Feeds offer headlines and links, but switching between articles, translation and audio adds friction. Some voice tools lack the context of the story being read.']),('The solution',['FlashAI combines a multilingual news feed, article translation, spoken playback and a voice agent with source references.','A user opens a report or asks a question; the app finds relevant feed material, translates when available, and reads the response aloud.'])])
    story+=page('02 / AUDIENCE & MARKET','Start with an achievable audience',[('Primary personas',['Hindi-first student: wants a quick explanation of current affairs and source links while studying.','Commuter or accessibility-focused listener: wants hands-free headlines and follow-up questions.','English/Hindi bilingual news reader: wants to compare stories and understand unfamiliar terms.']),('Bottom-up market scenario - annual revenue opportunity',['TAM: 100 million potential India users x INR 600/year = INR 60 billion.','SAM: 10 million reachable Hindi/English digital-news users x INR 600/year = INR 6 billion.','SOM: 10,000 paid users x INR 600/year = INR 6 million/year; 0.1% of modeled SAM.'])], 'Illustrative planning assumptions, not independently verified market research or evidence of demand. Paid conversion and willingness to pay require testing. Growth drivers: mobile news, audio use and regional-language access.')
    story+=page('03 / TECHNICAL DEPENDENCIES','A voice-first pipeline with explicit dependencies',[('Core architecture and integrations',['React/TypeScript client and Express API; live RSS/news providers feed an indexed story list with publisher citations.','Browser Web Speech handles recognition and synthesis; macOS companion uses Apple Speech and AVSpeechSynthesizer. Wispr Flow API is optional.','Optional Google Gemini integration supports generation and translation; existing non-model and public translation paths are fallbacks, with limitations.','MongoDB is optional; a local JSON store is used when unavailable. Current background companion is Mac-specific.']),('Operating principle',['Expose source links and uncertainty; never treat a fictional demo item as verified live news.'])])
    story+=page('03 / RISK MITIGATION','Control cost; degrade gracefully',[('If usage or prices spike',['Measure cost per active user and per completed answer; set rate limits and usage budgets.','Cache translations and story data, shorten model context, and route simple requests to lower-cost paths. Evaluate self-hosted speech and open-source models before committing to migration.']),('When a dependency fails',['News feed failure: serve labeled, time-stamped cached stories where available; show an unavailable state when stale data is unsuitable.','Model or translation failure: use grounded extractive responses or the original text with an explicit notice.','Speech failure: retain readable text and offer a supported voice or retry. Database failure: local fallback is suitable for a prototype, not shared production persistence.'])])
    story+=page('04 / GO-TO-MARKET','Earn the first 100 to 1,000 active users',[('First 100 users',['Recruit 30 students from campus groups and 20 accessibility/audio users for interviews and observed tasks.','Run a 50-person opt-in beta with one campus or community partner; fix translation, recognition and citation failures weekly.']),('From 100 to 1,000',['Recruit 3-5 campus and language-community pilots; target 200 activated users per pilot, with explicit consent and feedback.','Distribute short demos, publisher-linked share cards and referral invitations. Define activation as one story played or question answered with a source.','Track weekly active users, activation, week-4 retention, citation clicks, error rate and cost per active user. No current traction is asserted.']),('Growth and retention',['Use opt-in topic briefings and personalized follow-ups; measure whether referrals produce retained readers rather than one-off clicks.'])])
    story.pop()
    doc.build(story,onFirstPage=footer,onLaterPages=footer)
    print('Wrote',OUT)
if __name__=='__main__': main()
