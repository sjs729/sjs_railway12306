#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
 build_cities.py —— 生成全国城市数据 frontend/data/cities.json
 项目：铁路12306 移动端模仿
   作者：申家硕　学号：24001011009　班级：计算机24010
   创建：2026-10-12　修改：2026-12-03

 数据来源：tools/data/divisions.json（全国行政区划：省 → 市 → 区县）

 为什么要到县级：真实购票时出发站 / 到达站既可能是地级市（沈阳），
 也可能是县级市或市辖区（普兰店、大石桥、海城），所以选择器收录的是
 「地级市 + 县级市 / 县 / 市辖区」，与 12306 的站点选择保持一致。

 每条记录包含：
       name     站点名（已去掉「市 / 区 / 县 / 旗」等行政后缀）
       pinyin   全拼（用于拼音搜索）
       initial  首字母大写（用于 A-Z 索引与首字母搜索）
       level    city = 地级市，district = 县级市 / 县 / 市辖区
       province 所属省级行政区
       hot      是否热门城市

 运行：python tools/build_cities.py
=============================================================================
"""

import json
import re
from pathlib import Path

from pypinyin import lazy_pinyin

BASE_DIR = Path(__file__).resolve().parent.parent
SOURCE = BASE_DIR / 'tools' / 'data' / 'divisions.json'
OUTPUT = BASE_DIR / 'frontend' / 'data' / 'cities.json'

# ---------------------------------------------------------------------------
# 1. 热门城市（选择器首屏展示）
# ---------------------------------------------------------------------------
HOT = [
    '北京', '上海', '广州', '深圳', '杭州', '南京', '成都', '武汉',
    '西安', '重庆', '天津', '长沙', '郑州', '沈阳', '大连', '哈尔滨',
    '青岛', '厦门', '昆明', '济南', '合肥', '福州', '南昌', '贵阳',
]

# ---------------------------------------------------------------------------
# 2. 四个直辖市（其行政区划层级只有「市辖区 / 县」，需特殊处理）
# ---------------------------------------------------------------------------
MUNICIPALITIES = {'北京', '上海', '天津', '重庆'}

# ---------------------------------------------------------------------------
# 3. 行政层级占位名：本身不是地名，只用来承载下级行政区
# ---------------------------------------------------------------------------
PLACEHOLDER = {
    '市辖区', '县', '省直辖县级行政区划',
    '自治区直辖县级行政区划', '直辖县级行政区划',
}

# ---------------------------------------------------------------------------
# 4. 功能区：开发区 / 新区 / 矿区这类名字不是车站名，收录只会干扰检索。
#    注意用「包含」判断——完整名常带开发区前缀，如「安徽安庆经济开发区」。
# ---------------------------------------------------------------------------
GENERIC_WORDS = (
    '开发区', '新区', '工业区', '管理区', '矿区', '经济区', '产业区',
    '保税区', '旅游区', '度假区', '试验区', '示范区', '风景区', '园区',
    '实验区', '聚集区', '名胜区', '食品区', '委员会', '海域', '矿务局', '农垦',
)
GENERIC_EXACT = {'城区', '郊区', '新区', '矿区'}

# ---------------------------------------------------------------------------
# 5. 民族自治州 → 常用简称
#    自治州名称里含民族名，机械去后缀会残留「蒙古」「州」这类尾巴，因此直接列全
# ---------------------------------------------------------------------------
AUTONOMOUS = {
    '延边朝鲜族自治州': '延边',
    '恩施土家族苗族自治州': '恩施',
    '湘西土家族苗族自治州': '湘西',
    '阿坝藏族羌族自治州': '阿坝',
    '甘孜藏族自治州': '甘孜',
    '凉山彝族自治州': '凉山',
    '黔东南苗族侗族自治州': '黔东南',
    '黔南布依族苗族自治州': '黔南',
    '黔西南布依族苗族自治州': '黔西南',
    '楚雄彝族自治州': '楚雄',
    '红河哈尼族彝族自治州': '红河',
    '文山壮族苗族自治州': '文山',
    '西双版纳傣族自治州': '西双版纳',
    '大理白族自治州': '大理',
    '德宏傣族景颇族自治州': '德宏',
    '怒江傈僳族自治州': '怒江',
    '迪庆藏族自治州': '迪庆',
    '临夏回族自治州': '临夏',
    '甘南藏族自治州': '甘南',
    '海北藏族自治州': '海北',
    '黄南藏族自治州': '黄南',
    '海南藏族自治州': '海南',
    '果洛藏族自治州': '果洛',
    '玉树藏族自治州': '玉树',
    '海西蒙古族藏族自治州': '海西',
    '昌吉回族自治州': '昌吉',
    '博尔塔拉蒙古自治州': '博尔塔拉',
    '巴音郭楞蒙古自治州': '巴音郭楞',
    '克孜勒苏柯尔克孜自治州': '克孜勒苏',
    '伊犁哈萨克自治州': '伊犁',
}

# ---------------------------------------------------------------------------
# 6. 地名读音修正表
#    pypinyin 按常用词库注音，地名里的多音字容易读错（长海读成 zhanghai），
#    这里对已知易错地名做覆盖。键为「去行政后缀之后」的名字。
# ---------------------------------------------------------------------------
PINYIN_FIX = {
    '重庆': 'chongqing', '厦门': 'xiamen', '蚌埠': 'bengbu', '亳州': 'bozhou',
    '六安': 'luan', '丽水': 'lishui', '郴州': 'chenzhou', '长治': 'changzhi',
    '乐山': 'leshan', '台州': 'taizhou', '拉萨': 'lasa', '兖州': 'yanzhou',
    '铅山': 'yanshan', '婺源': 'wuyuan', '芝罘': 'zhifu', '茌平': 'chiping',
    '鄄城': 'juancheng', '藁城': 'gaocheng', '井陉': 'jingxing', '犍为': 'qianwei',
    '邛崃': 'qionglai', '汨罗': 'miluo', '耒阳': 'leiyang', '泌阳': 'biyang',
    '涡阳': 'woyang', '濉溪': 'suixi', '阆中': 'langzhong', '筠连': 'junlian',
    '什邡': 'shifang', '乐亭': 'laoting', '砀山': 'dangshan', '长海': 'changhai',
    '珙县': 'gongxian', '浚县': 'xunxian', '单县': 'shanxian', '莘县': 'sjsxian',
    '蔚县': 'yuxian', '蠡县': 'lixian', '歙县': 'shexian', '黟县': 'yixian',
    '冠县': 'guanxian', '芷江': 'zhijiang', '牟平': 'muping', '郓城': 'yuncheng',
    '郯城': 'tancheng', '汶上': 'wenshang', '峄城': 'yicheng', '徂徕': 'culai',
    '睢县': 'suixian', '鹿邑': 'luyi', '郾城': 'yancheng', '柘城': 'zhecheng',
    '郏县': 'jiaxian', '淅川': 'xichuan', '渑池': 'mianchi', '醴陵': 'liling',
    '攸县': 'youxian', '郧阳': 'yunyang', '秭归': 'zigui', '蕲春': 'qichun',
    '浠水': 'xishui', '硚口': 'qiaokou', '郫都': 'pidu', '冕宁': 'mianning',
    '勐海': 'menghai', '勐腊': 'mengla', '漾濞': 'yangbi', '巍山': 'weishan',
    '牟定': 'mouding', '禄丰': 'lufeng', '澄江': 'chengjiang', '噶尔': 'gaer',
    '格尔木': 'geermu', '湟中': 'huangzhong', '湟源': 'huangyuan', '循化': 'xunhua',
    '鄯善': 'shanshan', '尉犁': 'yuli', '焉耆': 'yanqi', '若羌': 'ruoqiang',
    '且末': 'qiemo', '莎车': 'shache', '泽普': 'zepu', '疏附': 'shufu',
    '疏勒': 'shule', '伽师': 'jiashi', '巴楚': 'bachu', '畹町': 'wanding',
}

# 去后缀时保留后缀的最短名字长度（避免「单县」被削成「单」）
MIN_NAME = 2

# 民族名：自治县 / 自治旗的名字里带民族，机械去后缀会留下「哈萨克族自治」这种尾巴
ETHNIC = (
    '满族|蒙古族|蒙古|回族|藏族|朝鲜族|土家族|苗族|侗族|白族|傣族|彝族|壮族|布依族|'
    '哈尼族|傈僳族|拉祜族|佤族|纳西族|景颇族|瑶族|水族|东乡族|土族|达斡尔族|仫佬族|'
    '羌族|撒拉族|维吾尔族|哈萨克族|柯尔克孜族|锡伯族|塔吉克族|塔吉克|乌孜别克族|'
    '俄罗斯族|鄂温克族|鄂伦春族|赫哲族|门巴族|珞巴族|基诺族|德昂族|保安族|裕固族|'
    '京族|独龙族|普米族|怒族|阿昌族|布朗族|毛南族|仡佬族|黎族|畲族|高山族|塔塔尔族|各族'
)


def strip_suffix(name):
    """行政区名去后缀，得到站名形式。

    普兰店区 → 普兰店        海城市 → 海城          长海县 → 长海
    阿克苏地区 → 阿克苏      神农架林区 → 神农架     浚县 → 浚县（单字不削）
    阿克塞哈萨克族自治县 → 阿克塞                    岫岩满族自治县 → 岫岩
    阿鲁科尔沁旗、兴安盟保留后缀——去掉后语义不完整
    """
    if name in AUTONOMOUS:
        return AUTONOMOUS[name]

    n = re.sub(r'(' + ETHNIC + r'|自治)+', '', name)

    # 长后缀优先：神农架林区要按「林区」削，不能按「区」削
    for suf in ('地区', '林区', '市', '区', '县'):
        if n.endswith(suf) and len(n) - len(suf) >= MIN_NAME:
            return n[:-len(suf)]
    return n


def is_generic(name):
    """判断是否为开发区 / 新区之类的功能区名，不作为站点收录"""
    if name in GENERIC_EXACT:
        return True
    return any(word in name for word in GENERIC_WORDS)


def romanize(name):
    """取拼音：优先查修正表，否则用 pypinyin"""
    if name in PINYIN_FIX:
        return PINYIN_FIX[name]
    return ''.join(lazy_pinyin(name)).lower()


def build():
    divisions = json.loads(SOURCE.read_text(encoding='utf-8'))

    records = {}          # name -> record，先写入的不被覆盖（地级市优先于同名区县）
    stats = {'city': 0, 'district': 0, 'dup': 0, 'generic': 0}

    def add(raw, level, province):
        raw = raw.strip()
        if not raw or raw in PLACEHOLDER:
            return
        # 功能区判断必须用原始名——「经济开发区」削掉后缀就匹配不到关键词了
        if is_generic(raw):
            stats['generic'] += 1
            return
        name = strip_suffix(raw)
        if name in records:
            stats['dup'] += 1
            return
        pinyin = romanize(name)
        records[name] = {
            'name': name,
            'pinyin': pinyin,
            'initial': (pinyin[0].upper() if pinyin else '#'),
            'level': level,
            'province': province,
            'hot': name in HOT,
        }
        stats[level] += 1

    for prov in divisions:
        province = prov['province']
        for city in prov['cities']:
            raw_city = city['name']
            districts = city['districts']

            if raw_city in PLACEHOLDER:
                if province in MUNICIPALITIES:
                    # 直辖市：「市辖区 / 县」的下级是区县，直辖市本身作为地级项
                    add(province, 'city', province)
                    for d in districts:
                        add(d, 'district', province)
                else:
                    # 省直辖县级行政区划：下级本身就是独立城市
                    for d in districts:
                        add(d, 'city', province)
                continue

            add(raw_city, 'city', province)
            for d in districts:
                add(d, 'district', province)

    ordered = sorted(records.values(), key=lambda r: (r['initial'], r['pinyin']))

    payload = {
        'code': 0,
        'message': 'success',
        'data': {
            'title': '选择城市',
            'hotLabel': '热门城市',
            'currentLabel': '当前定位',
            'placeholder': '输入城市名或拼音',
            'total': len(ordered),
            'hot': [r['name'] for r in ordered if r['hot']],
            'list': ordered,
        },
    }

    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + '\n',
                      encoding='utf-8')

    letters = sorted({r['initial'] for r in ordered})
    size_kb = OUTPUT.stat().st_size / 1024
    print(f'✓ 已生成 {OUTPUT}  （{size_kb:.0f} KB）')
    print(f'  站点总数：{len(ordered)}')
    print(f'    地级市：{stats["city"]}')
    print(f'    县级市 / 县 / 市辖区：{stats["district"]}')
    print(f'  热门城市：{len(payload["data"]["hot"])}  '
          f'{"✓" if len(payload["data"]["hot"]) == len(HOT) else "✗ 有缺失"}')
    print(f'  首字母分组（{len(letters)} 组）：{" ".join(letters)}')
    print(f'  跳过：重名 {stats["dup"]}，通用词 {stats["generic"]}')

    probes = ['普兰店', '大石桥', '盘锦', '瓦房店', '海城', '北京', '重庆', '浚县', '单县', '延边']
    print('  核对：', '  '.join(
        f'{p}={records[p]["pinyin"]}' if p in records else f'{p}=✗' for p in probes))


if __name__ == '__main__':
    build()
