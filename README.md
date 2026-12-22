# Skanz — Portfolio

Portfólio do Skanz, desenvolvedor full-stack de Roblox. Os números (visitas,
jogadores online, favoritos, avaliação) vêm direto da API do Roblox e são
renderizados no servidor, não no navegador.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4

---

## Como rodar

Clique duas vezes em **`testar.bat`** (instala as dependências na primeira vez,
sobe o servidor de desenvolvimento e abre o navegador).

Para ver exatamente o que vai pro ar, use **`testar-producao.bat`** — ele gera o
build real e serve ele.

Pelo terminal:

```bash
npm install
npm run dev      # desenvolvimento em http://localhost:3000
npm run build    # build de produção
npm run start    # serve o build
npm run typecheck
```

Requer Node.js 20 ou superior.

---

## Como os dados do Roblox funcionam

Toda a lógica está em [`src/lib/roblox.ts`](src/lib/roblox.ts). Três endpoints
públicos do Roblox são consultados em paralelo, por lote:

| Endpoint | O que traz |
| --- | --- |
| `games.roblox.com/v1/games` | nome, visitas, jogando agora, favoritos, criador |
| `games.roblox.com/v1/games/votes` | likes / dislikes (vira a % de avaliação) |
| `thumbnails.roblox.com/v1/games/icons` | ícone do jogo |

O que torna isso confiável:

- **Retry por universo.** O Roblox derruba jogos individuais quando está sob
  carga e devolve `[TITLE UNAVAILABLE]` no lugar de um erro. Cada jogo que volta
  assim é pedido de novo sozinho, o que quase sempre resolve.
- **Último valor bom.** Se ainda assim falhar, o jogo mantém os últimos números
  válidos em memória. Nada vira zero, nada some da grade.
- **Visitas monotônicas.** Visitas só sobem no Roblox, então o maior valor já
  visto é sempre o verdadeiro — uma resposta truncada nunca faz o contador do
  topo andar pra trás.
- **Snapshot no repositório.** Cada jogo em
  [`src/lib/games.config.ts`](src/lib/games.config.ts) carrega um `seed` com os
  números conhecidos. É o piso absoluto: mesmo com a API do Roblox fora do ar
  numa partida a frio, a página renderiza completa.
- **Stale-while-revalidate.** Um snapshot vale 60 s; passado isso, o visitante
  recebe o snapshot antigo na hora enquanto a atualização roda em segundo plano.

No cliente, [`live-provider.tsx`](src/components/live-provider.tsx) busca
`/api/games` a cada 60 s (e assim que a aba volta ao foco), então os contadores
seguem vivos sem recarregar a página.

### Adicionar ou remover um jogo

Edite [`src/lib/games.config.ts`](src/lib/games.config.ts). Cada entrada precisa
de `universeId`, `placeId`, `role` (`"creator"` ou `"contributor"`) e um `seed`.

Para descobrir o `universeId` a partir de um link de jogo:

```bash
curl "https://apis.roblox.com/universes/v1/places/<placeId>/universe"
```

**Jogo ainda não lançado:** deixe os números do `seed` em `0`. Enquanto o Roblox
não liberar os dados, ele aparece como "Em breve"; quando abrir, vira um card
normal sozinho. Depois do lançamento, preencha o `seed` com os números reais.

Campos opcionais:

- `featured: true` — entra na lista "Jogos Populares" do rodapé.
- `displayName` — sobrescreve o título quando o nome no Roblox tem ruído que a
  limpeza automática não pega (foi o caso de "Anime League TEST OLD").

---

## Idiomas

10 idiomas: `en`, `pt-br`, `es`, `zh`, `hi`, `ar`, `ru`, `ja`, `de`, `fr`.

O idioma vem da URL (`/pt-br`, `/ja`, …). O
[`proxy`](src/proxy.ts) detecta o idioma do visitante pelo cookie e
pelo cabeçalho `Accept-Language` e redireciona a raiz pra ele. Árabe renderiza
em RTL de verdade (`dir="rtl"`), com o layout espelhado.

Os textos ficam em
[`src/lib/i18n/dictionaries.ts`](src/lib/i18n/dictionaries.ts). Todos os
idiomas carregam o conjunto completo de chaves — não existe fallback silencioso
pro inglês.

---

## Lista de espera

O formulário posta em `/api/waitlist`, que valida o e-mail, deduplica sem
diferenciar maiúsculas, tem honeypot contra bots e limita a 5 envios por minuto
por IP.

Dois destinos de armazenamento, escolhidos automaticamente:

- **Upstash Redis**, se `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`
  estiverem definidos. Use isso em produção.
- **`data/waitlist.json`** caso contrário — prático pra desenvolver, mas em
  hospedagem serverless o disco é apagado entre requisições.

Copie `.env.example` para `.env.local` para configurar.

---

## Personalizar

| O quê | Onde |
| --- | --- |
| E-mail, Discord, GitHub, links, início de carreira | [`src/lib/site.ts`](src/lib/site.ts) |
| Jogos do portfólio | [`src/lib/games.config.ts`](src/lib/games.config.ts) |
| Textos de todos os idiomas | [`src/lib/i18n/dictionaries.ts`](src/lib/i18n/dictionaries.ts) |
| Cores, fontes, estilo dos cards | [`src/app/globals.css`](src/app/globals.css) |
| Currículo em PDF | [`resume/skanz-resume.html`](resume/skanz-resume.html) |

Os anos de experiência são calculados a partir de `careerStart` em `site.ts` —
não precisa atualizar todo ano.

### Currículo

O PDF que o botão "Baixar Currículo" entrega é gerado a partir de
[`resume/skanz-resume.html`](resume/skanz-resume.html). Edite o HTML e rode:

```bash
node resume/build.mjs
```

Ele usa o Chrome ou o Edge que já está instalado na máquina — nenhuma
dependência a mais — e grava `public/skanz-resume.pdf`. O layout é de uma
coluna só, de propósito: layouts de duas colunas são o que quebra os sistemas
de triagem automática (ATS) que as empresas usam para ler currículos.

---

## Deploy

Feito pra Vercel: `vercel --prod`, ou conecte o repositório. Cada página é
estática e revalidada a cada 60 s, então a CDN serve HTML pronto e o Roblox só é
consultado uma vez por minuto, não a cada visita.

Antes de subir, configure `NEXT_PUBLIC_SITE_URL` e as variáveis do Upstash.
