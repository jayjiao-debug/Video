#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: the lines file, written from the script (film as scenes v10: the short cut of v9 the owner chose on 5 Dec 2026,
about 3:50; her world speaks English), with the owner's round 1 notes on review cut v1 (6 Dec 2026): the opening starts
close to the newsstand and the two lines play over it (note 1); 我跟了三条街 (1); a voice upstairs calls her own name (14);
the reporter's 今天，我拍到的是真正的你 and the two lines after it cut (27, 28); both stutters are takes of their own (13, 19);
and one small line of the reporter's as she pushes through the crowd (5).

  python3 scripts/monroe/voice/make_lines.py          writes scripts/monroe/voice/monroe_lines.json

One row per spoken line: L(id, who, screens, pre=, after=, tts=, card=...). A screen is (Chinese subtitle, English).
For a line SPOKEN in English (everyone but the reporter) the English is the words said and the Chinese is the subtitle;
for the reporter's Chinese lines the English is only a reading. "pre" is the silent beat before a line (the action),
"after" the hold after it. "tts" is the text sent to the voice (the same words, with a direction in brackets).
The two lines the reporter feeds her on the stairs are in English: they have their own speaker key (je), same voice.
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
LINES = []


def L(id, who, screens, pre=None, after=None, tts=None, **kw):
    zh = "".join(s[0] for s in screens)
    en = " ".join(s[1] for s in screens)
    l = {"n": len(LINES) + 1, "id": id, "scene": id[0], "who": who, "zh": zh, "en": en,
         "screens": [{"zh": a, "en": b} for a, b in screens]}
    if pre is not None: l["pre"] = pre
    if after is not None: l["after"] = after
    if tts is not None: l["tts"] = tts
    l.update(kw)
    LINES.append(l)


# ------------------------------------------------------------------------------------------------ 1. THE STREET (A)
L("A01", "ji", [("前面那个，是玛丽莲·梦露。", "That woman ahead of us is Marilyn Monroe.")],
  tts="[hushed, excited] 前面那个，是玛丽莲·梦露。")
# (note 1: the film opens a few steps from the newsstand. She stops at it under this line: the glasses go up, she looks at
# her own face on a cover, the vendor looks through her)
L("A02", "ji", [("我跟了三条街。", "I've followed her for three blocks."), ("没有一个人认出她。", "Not one person has recognised her.")],
  tts="[hushed] 我跟了三条街。没有一个人认出她。")
# the glasses come down under 没有一个人认出她 and she walks on; as the line ends a shoulder clips her
L("A03", "pa", [("看路！", "Watch it, lady!")], pre=0.6, tts="[annoyed] Watch it, lady!")
# the subway stairs: she stops, turns, takes the glasses off, looks into the lens
L("A04", "mm", [("三条街了。", "Three blocks."), ("狗仔？", "You with the papers?")], pre=2.3,
  tts="[dry, wary] Three blocks. You with the papers?")
L("A05", "mm", [("不像，是吧。", "Don't look much like her, do I.")], pre=0.6, tts="[dry] Don't look much like her, do I.")
L("A06", "mm", [("想看看“她”吗？", "Do you want to see her?")], pre=0.8, tts="[sly] Do you want to see her?")
# the scarf comes off, the breath, the spine: GOLD, the brass hit, heads snap round
L("A07", "pb", [("是梦露！！", "It's Marilyn!!")], pre=2.8, after=0.2, tts="[screaming, thrilled] It's Marilyn!!")
# the marquee lights up (the title block), then the first time we hear the screen voice; the wink; FREEZE: her card
L("A08", "mm", [("你们好呀。", "Well… hello there.")], pre=2.6, after=3.3, tts="[playful, smiling] Well… hello there.",
  # (the delivery gate's reading rule: a card needs 0.5 s + a second for every 7 characters. The card had a row more,
  # "29岁 · 好莱坞最红的女明星", and 28 characters for its 2.8 s; these 16 can be read in the time it is up)
  card={"zh": "玛丽莲·梦露｜本名：诺玛·简｜特长：三秒变“她”",
        "en": "Marilyn Monroe | born Norma Jeane | special skill: turning into \"her\" in three seconds"},
  card_delay=0.5, card_hold=2.8, kind="intro")
# the crowd hits like a wave (other shouts are in the sound, not lines)
L("A09", "p2", [("梦露，你躲在纽约见谁？", "Marilyn! Who you seeing in New York?"), ("那个男人是谁？！", "Who's the fella?!")], pre=0.2,
  tts="[shouting] Marilyn! Who you seeing in New York? Who's the fella?!", gain_db=-4.0)   # (gain_db: this line's level in the mix, pinned: he shouts over the band)
# we spin round; at the edge of the crowd a woman in a headscarf and dark glasses squeezes OUT
L("A10", "fa", [("别挡道！", "Outta the way, lady!")], pre=2.0, tts="[annoyed, pushing past] Outta the way, lady!")
# she looks back at us across the heads, the smallest shrug, and is gone toward the subway stairs. We push through the
# crowd after her (note 5); when we are through she is almost at the foot of the stairs
L("A10b", "ji", [("借过！借过一下！", "Excuse me! Coming through!")], pre=1.3, tts="[straining, pushing through a crowd] 借过！借过一下！")
L("A11", "ji", [("……她拿自己当烟雾弹。", "…She used herself as a smoke screen.")], pre=1.6, after=0.5,
  tts="[stunned] ……她拿自己当烟雾弹。")

# ------------------------------------------------------------------------------------------------- 2. THE TRAIN (B)
# we jam through the closing doors; she hangs from a strap, whispering her lines over and over (note 8: the whisper is
# heard: sound, not a line); sees us; turns her face to the window
L("B01", "mm", [("烟雾弹都甩不掉你。", "A smoke screen like that, and I still can't lose you.")], pre=3.4,
  tts="[dry, annoyed] A smoke screen like that, and I still can't lose you.")
L("B02", "ji", [("你包成这样，是去见谁？", "Wrapped up like that. Who are you going to see?")], pre=0.3,
  tts="[curious] 你包成这样，是去见谁？")
L("B03", "mm", [("一个男人。", "A man.")], pre=0.4, tts="A man.")
L("B04", "ji", [("谁？", "Who?")], pre=0.5, tts="[eager] 谁？")
L("B05", "mm", [("尤金·奥尼尔。", "Eugene O'Neill.")], tts="[deadpan] Eugene O'Neill.")
L("B06", "ji", [("……写《安娜·克里斯蒂》那个？", "…The one who wrote Anna Christie?")], pre=0.4,
  tts="[hesitant, surprised] ……写《安娜·克里斯蒂》那个？")
# her head turns; the glasses come off and stay in her fist
L("B07", "mm", [("狗仔还看戏？", "A newshound who goes to the theatre?")], pre=1.0,
  tts="[surprised, amused] A newshound who goes to the theatre?")
L("B08", "ji", [("狗仔不看。", "Newshounds don't."), ("我看。", "I do.")], tts="狗仔不看。我看。")
# she almost smiles; the man beside her snaps open a tabloid: "her" on the front page
L("B09", "tm", [("瞧见没？", "Get a load of this."), ("这金发傻妞，要演陀思妥耶夫斯基。", "The dumb blonde wants to do Dostoevsky."),
                ("她会拼吗她？", "Betcha she can't even spell it.")], pre=1.1,
  tts="[chuckling] Get a load of this. The dumb blonde wants to do Dostoevsky. [laughs] Betcha she can't even spell it.")
# she looks at her own face on the page, and lets it go
L("B10", "mm", [("……是挺好笑的。", "…Yeah. That is pretty funny.")], pre=1.2, tts="[resigned] …Yeah. That is pretty funny.")
L("B11", "ji", [("你怎么不变成她？", "Why don't you turn into her?"), ("吓死他。", "Scare the life out of him.")], pre=0.8,
  tts="[indignant, under her breath] 你怎么不变成她？吓死他。")
L("B12", "mm", [("他笑的不是我。", "It isn't me he's laughing at."), ("是她。", "It's her.")],
  tts="[matter-of-fact] It isn't me he's laughing at. It's her.")
L("B13", "ji", [("有区别吗？", "Is there a difference?")], pre=0.3, tts="有区别吗？")
# she looks at her reflection in the black window
L("B14", "mm", [("今天就知道了。", "I'll know today.")], pre=1.2, after=1.2, tts="[thoughtful] I'll know today.")

# ------------------------------------------------------------------------------------------------ 3. THE STAIRS (C)
# West 44th Street: an old church, no sign, no crowd. Inside: the sign-in sheet, the shaking pencil; three steps up she
# sits and takes the glasses off for the last time
L("C01", "mm", [("我一句都想不起来了。", "I can't remember a single line.")], pre=4.0, tts="[nervous] I can't remember a single line.")
L("C02", "mm", [("给……给、给——", "G… g-gi… gi—")], pre=0.6, tts="[nervous, stammering] G... g-gi... gi—")   # (note 13: a take of its own)
# knuckles against her mouth; silence; then, from behind the camera, in careful English
L("C03", "je", [("“给我来杯威士忌。”", "Gimme a whiskey.")], pre=1.5, tts="[slowly, carefully] Gimme a whiskey.")
L("C04", "mm", [("……你怎么知道？", "…How did you know that?")], pre=1.0, tts="[astonished] …How did you know that?")
L("C05", "ji", [("你在地铁上念了一路。", "You said it the whole way on the train.")], tts="[gently] 你在地铁上念了一路。")
L("C06", "mm", [("他们拍了我十年。", "Ten years they've been taking my picture.")], pre=0.6,
  tts="[plain] Ten years they've been taking my picture.")
L("C07", "mm", [("没有一个人听过我在说什么。", "Not one of them ever listened to a word I said.")],
  tts="[hurt, plain] Not one of them ever listened to a word I said.")
# upstairs a door opens on the room's noise and a voice calls the next name down the stairwell: hers, the one she was
# born with (note 14); she looks up
L("C07b", "up", [("十三号！诺玛·简！", "Number thirteen! Norma Jeane!")], pre=1.3, tts="[calling out] Number thirteen! Norma Jeane!")
L("C08", "ji", [("那就变成她。", "Then turn into her."), ("三秒钟，他们全爱你。", "Three seconds, and they all love you.")], pre=1.0,
  tts="[urging] 那就变成她。三秒钟，他们全爱你。")
L("C09", "mm", [("我知道。", "I know.")], pre=0.4, tts="[flat] I know.")
# she looks at her hands
L("C10", "mm", [("我造她，就是因为没人要诺玛·简。", "I made her because nobody wanted Norma Jeane.")], pre=1.3,
  tts="I made her because nobody wanted Norma Jeane.")
L("C11", "mm", [("现在全世界都要她了。", "Now the whole world wants her.")], pre=0.3, tts="[plain] Now the whole world wants her.")
L("C12", "mm", [("还是没人要诺玛·简。", "And still, nobody wants Norma Jeane.")], pre=0.3,
  tts="[plain, hurt] And still, nobody wants Norma Jeane.")
# she stands; wipes her palms on her coat
L("C13", "mm", [("所以今天，她不上去。", "So today she stays down here."), ("我上去。", "I go up.")], pre=1.3, after=0.9,
  tts="[resolved] So today she stays down here. I go up.")

# -------------------------------------------------------------------------------------------------- 4. THE ROOM (D)
L("D01", "ji", [("这间屋子有个规矩：", "This room has one rule:"), ("从来不鼓掌。", "nobody ever applauds.")], pre=1.4,
  tts="[hushed] 这间屋子有个规矩：从来不鼓掌。")
# her scene partner sits at the table; the door at the back opens; she walks in with the suitcase; stops; opens her mouth
L("D02", "mm", [("给——", "Gi—")], pre=3.0, tts="[nervous, voice catching] Gi—")   # (note 19: a take of its own)
# stuck; a chair creaks; the gold starts, the sticks count her in; she shuts her eyes and stops it; two seconds of silence
L("D03", "mm", [("给我来杯威士忌。", "Gimme a whiskey."), ("姜汁汽水另放。", "Ginger ale on the side.")], pre=4.4,
  tts="[weary, flat] Gimme a whiskey. Ginger ale on the side.", post="stage")
L("D04", "mm", [("别小气，宝贝。", "And don't be stingy, baby.")], pre=1.1, after=10.6,
  tts="[dry] And don't be stingy, baby.", post="stage",
  card={"zh": "真事｜1956年2月17日｜在场的演员回忆：｜「那是我第一次在那儿听到掌声。」",
        "en": "True | 17 February 1956 | An actor who was in the room: | \"It was the first time I'd ever heard applause there.\""},
  card_delay=6.8, card_hold=4.2, kind="seal")

# ------------------------------------------------------------------------------------------------- 5. THE STEPS (E)
L("E01", "mm", [("演砸了。", "I was awful.")], pre=1.5, tts="[upset, shaky] I was awful.")
L("E02", "ji", [("第一个字，你卡住了。", "You got stuck on the first word.")], pre=0.4, tts="第一个字，你卡住了。")
L("E03", "mm", [("……我就知道。", "…I knew it.")], pre=0.3, tts="[deflated] …I knew it.")
L("E04", "ji", [("后面那几分钟，", "And for the minutes after that,"), ("满屋子没人敢喘气。", "nobody in the room dared to breathe.")], pre=0.4,
  tts="[warmly] 后面那几分钟，满屋子没人敢喘气。")
# she takes that in; a long breath out; she looks at our camera as if for the first time
L("E05", "mm", [("你这个狗仔。", "Some newshound you are."), ("闪光灯一下都没亮过。", "Your flashbulb never went off once.")],
  pre=1.3, tts="[wry] Some newshound you are. Your flashbulb never went off once.")
# she stands, wipes her face, puts a hand to her scarf
L("E06", "mm", [("来。给你“她”。", "Come on. I'll give you her."), ("够你上头版。", "That's a front page.")], pre=1.0,
  tts="[brisk] Come on. I'll give you her. That's a front page.")
L("E07", "ji", [("不用。", "No need.")], tts="不用。")
L("E08", "mm", [("不用？", "No?")], pre=0.3, tts="[surprised] No?")
# (notes 27 and 28: the reporter says what she filmed; "She wasn't here today." / 「所以才拍。」 are cut, so the line runs
# into her laugh)
L("E09", "ji", [("今天，我拍到的是真正的你。", "Today I got the real you.")], tts="[softly, sure] 今天，我拍到的是真正的你。")
# she takes that in; and laughs: a real one, plain, a little crooked
L("E12", "mm", [("那可卖不出去。", "Well. That'll never sell.")], pre=1.0, tts="[laughs] Well. That'll never sell.")
# white light flickers at the end of the street; the pack comes round the corner
L("E13", "p1", [("在那儿！梦露！", "There she is! Marilyn!")], pre=1.1, tts="[shouting] There she is! Marilyn!")
L("E14", "mm", [("看好了。", "Now watch."), ("这回，是我自己要去的。", "This time, I'm going because I want to.")], pre=0.9,
  tts="[calm, sure] Now watch. This time, I'm going because I want to.")
# the breath, the shoulders, the scarf: GOLD, the whole theme; she walks down the steps into the storm
L("E15", "p2", [("梦露！那个男人到底是谁？！", "Marilyn! Who's the man?!")], pre=2.3, tts="[shouting] Marilyn! Who's the man?!")
L("E16", "mm", [("尤金·奥尼尔。", "Eugene O'Neill.")], pre=0.3, tts="[playful, smiling] Eugene O'Neill.")
L("E17", "p1", [("谁？哪个片厂的？！", "Who? What studio's he with?!")], tts="[shouting, confused] Who? What studio's he with?!")
L("E18", "mm", [("自己查。", "Look it up.")], tts="[sweetly teasing] Look it up.", gain_db=-0.8)
# she keeps walking; deep in the white light she glances back: the crooked smile; OUR flash, once; FREEZE; the two cards
L("E19", "p3", [("奥……尼……怎么拼？", "O… apostrophe… how d'you spell that?")], pre=0.5, after=8.8,
  tts="[confused, muttering] O… apostrophe… how d'you spell that?", gain_db=9.0,   # (he mutters: lifted over the band)
  card={"zh": "八天后，她带着自己的合同回到好莱坞。｜那部电影上映时，《纽约时报》的影评写道：｜「玛丽莲·梦露终于证明了，她是个演员。」",
        "en": "Eight days later she flew back to Hollywood with a contract of her own. | When that film came out, the New York Times review said: | she \"has finally proved herself an actress\"."},
  card_delay=1.3, card_hold=7.4, kind="closing")   # (7.4 s: its 47 characters need 7.2 s to be read)

FILM = {
    "film": "monroe", "version": 3,
    "source": "film_as_scenes_v10_short.md (5 Dec 2026): the short cut of v9 the owner chose; her world speaks English with the approved Chinese as the subtitle; the reporter speaks Chinese",
    "title": {"zh": "采访玛丽莲·梦露的一天", "en": "A Day Interviewing Marilyn Monroe"},
    "subtitle": {"zh": "1956 · 纽约", "en": "New York, 1956"},
    "speakers": {
        "ji": "记者 (the camera, never seen; standard Mandarin, the series voice)",
        "je": "记者, the two lines she feeds her in careful English (the same voice)",
        "mm": "她 (the lead: her own voice plain and dry; the screen voice three times only)",
        "pa": "路人, a man who clips her shoulder",
        "pb": "路人, a woman who sees her first",
        "p1": "狗仔甲 (press)", "p2": "狗仔乙 (press)", "p3": "狗仔丙 (press, the one who cannot spell it)",
        "fa": "影迷, a fan pushing in",
        "tm": "男人 with the tabloid on the train",
        "up": "a voice upstairs, calling the next name down the stairwell (never seen)",
    },
    "scenes": {
        "A": {"time": "1956年2月17日 · 纽约", "en": "17 Feb 1956 · New York", "place": "street"},
        "B": {"time": "地铁上", "en": "On the subway", "place": "train"},
        "C": {"time": "西44街", "en": "West 44th Street", "place": "stairs"},
        "D": {"time": "楼上", "en": "Upstairs", "place": "room"},
        "E": {"time": "入夜", "en": "Nightfall", "place": "church"},
    },
    "gap": 0.12, "lead": 0.034,
    "engine": {
        "spoken": {"ji": "zh", "je": "en", "mm": "en", "pa": "en", "pb": "en", "p1": "en", "p2": "en", "p3": "en", "fa": "en", "tm": "en", "up": "en"},
        "places": ["street", "train", "church", "stairs", "room"],
        "title_after": "A07", "title_delay": 0.35, "title_hold": 2.6,
        "rate_zh": 4.3, "rate_en": 2.7, "tail_s": 0.6, "laugh_lead": {"E12": 1.0},
    },
    "lines": LINES,
}

if __name__ == "__main__":
    out = os.path.join(HERE, "monroe_lines.json")
    json.dump(FILM, open(out, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    said = lambda l: l["en"] if FILM["engine"]["spoken"][l["who"]] == "en" else l["zh"]
    by = {}
    for l in LINES: by[l["who"]] = by.get(l["who"], 0) + len(l.get("tts", said(l)))
    print(len(LINES), "lines ->", out)
    print("characters sent to the voice, by speaker:", by, "total", sum(by.values()))
