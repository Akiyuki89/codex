> [!analogia] A mala já feita
>
> Antes, você colocava o guarda-roupa inteiro na mala e tirava o excesso no aeroporto. Agora, só entra o que está na lista. Falta apenas **fechar bem apertado**: minificar.

## Os comandos

| Você usa | Comando |
| --- | --- |
| Vite | `vite build` |
| Next.js | `next build` |
| Linha de comando | `npx @tailwindcss/cli -i entrada.css -o saida.css --minify` |

## O que sair do projeto

Se veio de um tutorial antigo, remova:

| Antigo | Por quê |
| --- | --- |
| `purge` e PurgeCSS | O CSS já sai sob demanda |
| `autoprefixer` | A versão 4 coloca os prefixos |
| `postcss-import` | Também já faz |
| `cssnano` | O build já minifica |

## Quanto pesa?

Todas as 277 classes diferentes usadas nos exemplos desta trilha, juntas, com o reset e as variáveis, deram um arquivo de **28 KB**. Comprimido pelo servidor, **6 KB**: menos que uma foto pequena.

O arquivo cresce devagar: a segunda tela usa quase as mesmas classes da primeira.

## Antes de publicar

- [ ] Rode o build e abra o resultado, e não o modo de desenvolvimento
- [ ] Passe pelas telas com classes condicionais
- [ ] Confira o modo escuro, o celular e o foco pelo teclado
- [ ] Sirva o CSS comprimido e com cache longo: o nome do arquivo muda a cada build

> [!nao] O `<script>` do navegador em produção
>
> O `@tailwindcss/browser` monta o CSS na máquina de cada visitante. A página pisca, e fica sem estilo se o script não carregar.
