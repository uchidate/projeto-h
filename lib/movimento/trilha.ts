/**
 * O especial das trilhas tem formato próprio (disco, clima por faixa, a fala que ficou), diferente
 * dos especiais montados por blocos. Os textos vivem aqui; as imagens recortadas, no WordPress.
 */
export type Clima = 'noite' | 'neve' | 'natal' | 'petalas' | 'chuva'

export interface Faixa {
    id: string; clima: Clima; cor: string; dorama: string; slug: string; ano: number
    titulo: string; coreano?: string; sentido: string; voz: string; youtube: string
    casal: string; emissora: string; palavra: string
    fala: { video: string; exata: boolean; trecho?: [number, number]; coreano: string; som: string; traducao: string; quem: string; spoiler?: boolean }
    contexto: { olho: string; titulo: string; texto: string }
    numero: { valor: string; texto: string }
    ficha: [string, string][]
    ladoB: { titulo: string; nota: string; youtube: string }[]
    cenas: { youtube: string; titulo: string; nota: string }[]
}

const SLUG = 'musicas-de-dorama'
const IMAGENS = 'https://www.hallyuhub.com.br/wp-content/uploads/movimento/' + SLUG

export const TRILHA = {
    slug: SLUG,
    nome: 'As músicas de dorama que ficaram na cabeça',
    chamada: 'Aperte o play numa lembrança',
    resumo: 'Cinco músicas de dorama para ouvir, as cenas, a história de cada uma e a fala que ficou, com pronúncia em coreano.',
    capa: IMAGENS + '/capa.jpg',
    imagens: IMAGENS,
}

export const FAIXAS: Faixa[] = [
    {
        "id": "estrelas",
        "clima": "noite",
        "cor": "#b9a8ff",
        "dorama": "Meu Amor das Estrelas",
        "slug": "meu-amor-das-estrelas",
        "ano": 2013,
        "titulo": "My Destiny",
        "sentido": "“Meu destino”",
        "voz": "LYn",
        "youtube": "D07Q2k04uCU",
        "casal": "Song-yi e Min-joon",
        "emissora": "SBS",
        "palavra": "치맥 DESTINY",
        "fala": {
            "video": "PX3k11lAwc8",
            "exata": false,
            "coreano": "눈 오는 날에는 치킨에 맥주인데…",
            "som": "nun ô-nun na-re-nun tchi-kin-é méc-tchu-in-dê",
            "traducao": "“Dia de neve é dia de frango frito com cerveja…”",
            "quem": "Cheon Song-yi, episódio 10. A frase levou a China inteira a pedir frango com cerveja."
        },
        "contexto": {
            "olho": "Onde ela toca",
            "titulo": "Um homem de outro planeta e uma vizinha barulhenta",
            "texto": "Ele vive na Terra há 400 anos, esperando a hora de voltar para casa. Aí a atriz mais famosa do país vira vizinha de porta."
        },
        "numero": {
            "valor": "1º",
            "texto": "nas paradas coreanas ainda em dezembro de 2013, com a série no começo. No ano seguinte, a canção levou o prêmio de melhor trilha no Baeksang."
        },
        "ficha": [
            [
                "Voz",
                "LYn"
            ],
            [
                "Série",
                "Meu Amor das Estrelas"
            ]
        ],
        "ladoB": [],
        "cenas": [
            {
                "youtube": "PX3k11lAwc8",
                "titulo": "“Eu não sabia que ia gostar de um alienígena”",
                "nota": "Melhores momentos · 9 min"
            },
            {
                "youtube": "rYmM-IiO5to",
                "titulo": "O ouvido dele escuta o que ela sente",
                "nota": "5 min"
            },
            {
                "youtube": "-yN0hXrQOTY",
                "titulo": "“Para com isso!”: Song-yi sendo Song-yi",
                "nota": "2 min"
            }
        ]
    },
    {
        "id": "neve",
        "clima": "neve",
        "cor": "#bcd6ff",
        "dorama": "Goblin",
        "slug": "goblin",
        "ano": 2017,
        "titulo": "I Will Go to You Like the First Snow",
        "coreano": "첫눈처럼 너에게 가겠다",
        "sentido": "“Vou até você como a primeira neve”",
        "voz": "Ailee",
        "youtube": "6rS7OUGXUik",
        "casal": "Kim Shin e Eun-tak",
        "emissora": "tvN",
        "palavra": "첫눈 GOBLIN",
        "fala": {
            "video": "d4GaQ30slGI",
            "exata": true,
            "trecho": [76, 93],
            "coreano": "날이 좋아서, 날이 좋지 않아서, 날이 적당해서",
            "som": "na-ri djô-a-sô, na-ri djô-tchi a-na-sô, na-ri djóc-dang-hé-sô",
            "traducao": "“Porque o dia estava bonito, porque não estava, porque estava na medida.”",
            "quem": "Kim Shin, episódio 6. Ele quer dizer que todo dia com ela valeu."
        },
        "contexto": {
            "olho": "Onde ela toca",
            "titulo": "O tema de quem sabe que vai se despedir",
            "texto": "É a música do casal principal: um goblin que não consegue morrer e a garota que pode libertá-lo. Se o amor der certo, ele vai embora."
        },
        "numero": {
            "valor": "2017",
            "texto": "inteiro no topo: a música terminou o ano em primeiro lugar na parada anual do Melon. Ailee contou que passou mais de um ano cantando essa canção de inverno quase todos os dias."
        },
        "ficha": [
            [
                "Voz",
                "Ailee"
            ],
            [
                "Música",
                "Rocoberry"
            ],
            [
                "Letra",
                "Lee Mi-na"
            ],
            [
                "Direção musical",
                "Nam Hye-seung"
            ]
        ],
        "ladoB": [
            {
                "titulo": "Stay With Me",
                "nota": "Chanyeol e Punch · 500 milhões de views",
                "youtube": "pcKR0LPwoYs"
            },
            {
                "titulo": "Beautiful",
                "nota": "Crush",
                "youtube": "W0cs6ciCt_k"
            }
        ],
        "cenas": [
            {
                "youtube": "UucULf34v4g",
                "titulo": "“Eu caso com você, moço”",
                "nota": "Episódio 1 · 2 min"
            },
            {
                "youtube": "cDSE6jzt09c",
                "titulo": "Ele percebe o que está sentindo",
                "nota": "Episódio 4 · 2 min"
            },
            {
                "youtube": "d4GaQ30slGI",
                "titulo": "A confissão: o dia bonito, o dia feio, o dia qualquer",
                "nota": "Episódio 6 · 2 min"
            }
        ]
    },
    {
        "id": "verao",
        "clima": "natal",
        "cor": "#ffd08a",
        "dorama": "Nosso Eterno Verão",
        "slug": "nosso-eterno-verao",
        "ano": 2021,
        "titulo": "Christmas Tree",
        "sentido": "Uma árvore de Natal numa série chamada verão",
        "voz": "V (BTS)",
        "youtube": "lj8TV9q59P4",
        "casal": "Woong e Yeon-su",
        "emissora": "SBS",
        "palavra": "여름 VERÃO",
        "fala": {
            "video": "cTDuBAtRllo",
            "exata": true,
            "trecho": [1131, 1142],
            "coreano": "그저 그런 사랑한 거 아니잖아 우리",
            "som": "ku-djó ku-rón sa-rang-han gó a-ni-dja-na u-ri",
            "traducao": "“O que a gente viveu não foi um amor qualquer.”",
            "quem": "Woong e Yeon-su, quando a verdade finalmente sai."
        },
        "contexto": {
            "olho": "Como ela nasceu",
            "titulo": "Um favor de amigo",
            "texto": "Choi Woo-shik, o protagonista, é amigo próximo de V. A canção foi escrita pela diretora musical da série, em parceria com Kim Kyung-hee, e saiu na véspera do Natal."
        },
        "numero": {
            "valor": "79º",
            "texto": "na Billboard Hot 100, em janeiro de 2022. Foi a primeira trilha de dorama coreano a entrar na principal parada dos Estados Unidos."
        },
        "ficha": [
            [
                "Voz",
                "V (BTS)"
            ],
            [
                "Composição",
                "Nam Hye-seung e Kim Kyung-hee"
            ]
        ],
        "ladoB": [
            {
                "titulo": "Drawer (“Gaveta”)",
                "nota": "10CM · da mesma série",
                "youtube": "gNP-IqAn1wU"
            }
        ],
        "cenas": [
            {
                "youtube": "7NnlYGSzEJ0",
                "titulo": "A primeira da turma contra o último: só provocação",
                "nota": "Escola · 15 min"
            },
            {
                "youtube": "HhC59bEG00c",
                "titulo": "O sermão que termina em beijo",
                "nota": "1 min"
            },
            {
                "youtube": "cTDuBAtRllo",
                "titulo": "“O que a gente teve não foi um amor qualquer”",
                "nota": "Episódios 5 e 6 · 20 min"
            }
        ]
    },
    {
        "id": "encontro",
        "clima": "petalas",
        "cor": "#ffb3c7",
        "dorama": "Pretendente Surpresa",
        "slug": "pretendente-surpresa",
        "ano": 2022,
        "titulo": "Love, Maybe",
        "coreano": "사랑인가 봐",
        "sentido": "“Acho que é amor”",
        "voz": "MeloMance",
        "youtube": "UoBsiQW23IY",
        "casal": "Tae-moo e Ha-ri",
        "emissora": "SBS",
        "palavra": "사랑 AMOR",
        "fala": {
            "video": "uj7jdYMrDSA",
            "exata": false,
            "coreano": "먼저 키스 해놓고!",
            "som": "món-djó ki-ssu hé-nô-kô",
            "traducao": "“Mas foi você que me beijou primeiro!”",
            "quem": "Kang Tae-moo, episódio 8, cobrando um encontro."
        },
        "contexto": {
            "olho": "Onde ela toca",
            "titulo": "O momento em que não dá mais para fingir",
            "texto": "Ela foi ao encontro às cegas para ser dispensada. A música é o som de quando o plano começa a dar errado do melhor jeito."
        },
        "numero": {
            "valor": "100 mi",
            "texto": "de reproduções no Spotify, marca alcançada em 2025. Em 2022, foi eleita a melhor trilha no Melon Music Awards, com o prêmio entregue pelo próprio casal da série."
        },
        "ficha": [
            [
                "Voz",
                "MeloMance"
            ],
            [
                "Série",
                "Pretendente Surpresa"
            ]
        ],
        "ladoB": [
            {
                "titulo": "Love, Maybe (acústica)",
                "nota": "Na voz de Kim Se-jeong, a protagonista",
                "youtube": "V3qCiCv_WIo"
            }
        ],
        "cenas": [
            {
                "youtube": "uj7jdYMrDSA",
                "titulo": "Todo mundo percebe, menos os dois",
                "nota": "20 min"
            },
            {
                "youtube": "HKzeGI-hutY",
                "titulo": "Enfrentando o trauma juntos",
                "nota": "11 min"
            }
        ]
    },
    {
        "id": "chuva",
        "clima": "chuva",
        "cor": "#8fd0e8",
        "dorama": "Rainha das Lágrimas",
        "slug": "rainha-das-lagrimas",
        "ano": 2024,
        "titulo": "Love You With All My Heart",
        "coreano": "미안해 미워해 사랑해",
        "sentido": "“Desculpa, te odeio, te amo”",
        "voz": "Crush",
        "youtube": "Z4qVfCi_lUI",
        "casal": "Hyun-woo e Hae-in",
        "emissora": "tvN",
        "palavra": "눈물 LÁGRIMAS",
        "fala": {
            "video": "DpGbWYdpExk",
            "exata": true,
            "coreano": "그래도 괜찮다면, 나랑 결혼해 줄래?",
            "som": "ku-ré-dô kwen-tchan-ta-myón, na-rang kyó-ron-hé djul-lé",
            "traducao": "“Mesmo assim, se estiver tudo bem… quer casar comigo?”",
            "quem": "Hyun-woo para Hae-in, no último episódio: sem prometer perfeição, só consertar o que quebrar.",
            "spoiler": true
        },
        "contexto": {
            "olho": "Onde ela toca",
            "titulo": "Três frases que um casal em crise não consegue dizer",
            "texto": "O título em coreano já é a história inteira: um casamento no fim, e duas pessoas descobrindo que a mágoa e o amor ainda moram juntos."
        },
        "numero": {
            "valor": "4",
            "texto": "paradas lideradas ao mesmo tempo em abril de 2024, entre elas a de toque de celular e a de música de espera. A Coreia inteira ouvia ao ligar para alguém."
        },
        "ficha": [
            [
                "Voz",
                "Crush"
            ],
            [
                "Direção musical",
                "Nam Hye-seung"
            ]
        ],
        "ladoB": [
            {
                "titulo": "The Reasons of My Smiles",
                "nota": "BSS (SEVENTEEN) · o lado alegre da série",
                "youtube": "ucpb4BYNJ6s"
            }
        ],
        "cenas": [
            {
                "youtube": "xE2B4LPgkCU",
                "titulo": "Ele aparece para salvar o dia dela",
                "nota": "Episódio 2 · 2 min"
            },
            {
                "youtube": "yQuJi4BHbEg",
                "titulo": "O beijo no lugar das lembranças",
                "nota": "Episódio 5 · 3 min"
            },
            {
                "youtube": "a5WcGhgMwgs",
                "titulo": "O que ela ouve sem querer no restaurante",
                "nota": "Episódio 8 · 1 min"
            }
        ]
    }
]

export const FONTES: { texto: string; url: string }[] = [
    {
        "url": "https://www.tenasia.co.kr/article/2013122792534",
        "texto": "TenAsia: “My Destiny” lidera as paradas"
    },
    {
        "url": "https://en.wikipedia.org/wiki/I_Will_Go_to_You_Like_the_First_Snow",
        "texto": "Ficha de “I Will Go to You Like the First Snow”"
    },
    {
        "url": "https://www.tenasia.co.kr/article/2018030275504",
        "texto": "TenAsia: Ailee sobre cantar a música o ano todo"
    },
    {
        "url": "https://www.soompi.com/article/1692977wpp/exos-chanyeol-and-punchs-stay-with-me-from-goblin-becomes-1st-k-drama-ost-mv-ever-to-hit-500-million-views",
        "texto": "Soompi: “Stay With Me” chega a 500 milhões"
    },
    {
        "url": "https://www.soompi.com/article/1503821wpp/watch-btss-v-sings-christmas-tree-in-mv-teaser-for-our-beloved-summer-ost-release-date-confirmed",
        "texto": "Soompi: os créditos de “Christmas Tree”"
    },
    {
        "url": "https://www.bandwagon.asia/articles/bts-v-kim-taehyung-christmas-tree-from-our-beloved-summer-becomes-first-k-drama-ost-to-enter-billboard-hot-100-hybe-january-2022",
        "texto": "Bandwagon: a estreia na Billboard Hot 100"
    },
    {
        "url": "https://www.allkpop.com/article/2025/07/love-maybe-becomes-melomances-first-song-to-hit-100-million-streams-on-spotify",
        "texto": "allkpop: “Love, Maybe” no Spotify"
    },
    {
        "url": "https://www.allkpop.com/article/2024/05/crush-secures-quadruple-crown-on-circle-chart-with-ost-sorry-hate-you-love-you",
        "texto": "allkpop: Crush lidera quatro paradas"
    },
    {
        "url": "https://en.wikipedia.org/wiki/Nam_Hye-seung",
        "texto": "Nam Hye-seung, trabalhos"
    },
    {
        "url": "https://www.asiatoday.co.kr/kn/view.php?key=938889",
        "texto": "Asia Today: a fala do frango com cerveja"
    },
    {
        "url": "https://www.youtube.com/watch?v=d4GaQ30slGI",
        "texto": "tvN: a confissão de Goblin"
    },
    {
        "url": "https://www.youtube.com/watch?v=cTDuBAtRllo",
        "texto": "SBS: a fala de Nosso Eterno Verão"
    },
    {
        "url": "https://www.youtube.com/watch?v=iC0ZPfpUukA",
        "texto": "SBS: a fala de Pretendente Surpresa"
    },
    {
        "url": "https://www.elle.co.kr/article/1864193",
        "texto": "Elle Korea: o pedido no final de Rainha das Lágrimas"
    }
]
