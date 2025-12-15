# Desafio Técnico – Lumis

Repositório destinado ao desenvolvimento do desafio técnico para Desenvolvedor Front-End Lumis. A aplicação consiste em uma Pokédex que consome dados da PokéAPI, permitindo a busca de Pokémon por nome sem recarregar a página, com foco em organização de código, performance e boas práticas de front-end.

---

## Requisitos:

- Node.js v12.22.12
- npm

A versão do Node é fixa para garantir compatibilidade total com as dependências utilizadas no projeto.

---

## Como rodar o projeto:

Instale as dependências:

```bash
npm install
```

Inicie o ambiente de desenvolvimento:

```bash
gulp dev
```

O projeto será executado em:

http://localhost:3000

---

## Estrutura do projeto:

```
src/
  html/
    templates/
    subtemplates/
  js/
  scss/
    config/
    subtemplates/
  img/
    banners/
```

Todo o desenvolvimento acontece dentro da pasta `src`.  
A pasta `dist` é gerada automaticamente pelo Gulp e contém o build final do projeto.

---

## Tasks do Gulp:

### `gulp dev`

Executa o ambiente de desenvolvimento com live reload.

- Limpa a pasta dist
- Gera o HTML final
- Compila SCSS
- Concatena JavaScript
- Otimiza imagens
- Inicia servidor local
- Observa alterações nos arquivos

---

### `gulp build`

Gera o build completo para produção.

- Limpa a pasta dist
- Gera HTML final
- Gera CSS minificado
- Gera JavaScript minificado
- Otimiza imagens

---

### `gulp html`

Gera apenas o HTML final dentro da pasta dist.

---

### `gulp css`

Gera apenas o CSS otimizado para produção dentro da pasta dist.

---

### `gulp js`

Gera apenas o JavaScript otimizado para produção dentro da pasta dist.

---

### `gulp img`

Realiza apenas a otimização das imagens.

---

## Organização do HTML:

O projeto utiliza file include para composição de HTML, permitindo a separação de templates e subtemplates reutilizáveis, como header, footer e componentes comuns.

Ao escrever o html, pode incluir outro arquvivo utilizando: `@@include('nomedoarquivo.html')`

---

## Observações:

O projeto possui uma base global de CSS com reset, variáveis e estilos fundamentais, visando consistência visual, facilidade de manutenção e escalabilidade.

Todo projeto foi desenvolvido com Git Flow, mantendo todo histórico de desenvolvimento neste repositório.

---
