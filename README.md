# Meu Ritmo

PWA para acompanhar metas pessoais no seu ritmo: quantitativas com prazo, de frequência, financeiras por categoria e tarefas diárias.

Esta é a base do projeto: sem backend, com dados fictícios em memória (recarregar a página restaura os dados de exemplo).

## Como rodar

Requer Node.js 20.19+ ou 22.12+.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # checagem de tipos + build em dist/
npm run preview   # serve o build em http://localhost:4173 (com service worker)
```

O service worker só é registrado no build de produção. Para testar a instalação e o modo offline, use `npm run build && npm run preview`.

Para regenerar os ícones PNG: `npm run icons`.

## Estrutura

```
src/
  app/            App, rotas (hash) e registro do service worker
  components/
    layout/       AppLayout, navegação inferior/lateral, logo
    ui/           Button, IconButton, Card, Badge, ProgressBar, TextField, SelectField
  features/
    metas/        tipos, dados fictícios, estado (Context + useReducer), cálculo de progresso e sequência, MetaCard, tela Metas
    hoje/         bloco "Hoje" com as tarefas diárias
    inicio/       tela inicial
    nova-meta/    formulário de nova meta
  hooks/          useHoje (data local que vira à meia-noite)
  lib/            datas, formatação pt-BR, cn
  styles/         Tailwind e tokens de design
public/           manifesto, service worker e ícones
vite/             plugin que injeta a lista de arquivos do build no service worker
scripts/          gerador de ícones (sem dependências)
```

## Regras de produto implementadas

- Sequência quebrada mostra um convite ao recomeço, nunca culpa.
- Metas podem ser pausadas e retomadas; períodos em pausa não quebram a sequência.
- Tarefas diárias são derivadas dos registros do dia: zeram à meia-noite e não acumulam pendências.
- Desmarcar uma tarefa apenas remove o registro de hoje, sem alerta.
