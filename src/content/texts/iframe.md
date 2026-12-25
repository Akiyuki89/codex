> [!definicao]
>
> `<iframe>` abre **outra página dentro da sua**. É assim que se incorporam vídeos do YouTube, mapas e formulários de pagamento.

## Um vídeo do YouTube

```fluxo
Abra o vídeo
Compartilhar
Incorporar
Copie o código
Cole no seu HTML
```

O código vem pronto. Vale ajustar algumas coisas:

```html
<iframe
  src="https://www.youtube-nocookie.com/embed/ID_DO_VIDEO"
  title="Como sovar a massa do pão"
  width="560" height="315"
  loading="lazy"
  allow="encrypted-media; picture-in-picture; fullscreen"
  referrerpolicy="strict-origin-when-cross-origin"></iframe>
```

- **`src`:** `youtube-nocookie.com` é o modo que evita cookies até o play.
- **`title`:** diz o que há ali. Sem ele, o leitor de tela anuncia só “quadro”.
- **`loading="lazy"`:** só carrega quando estiver perto da tela. O player é pesado.
- **`allow`:** libera recursos, como a tela cheia.

> [!atencao] Atributos antigos
>
> `frameborder` é obsoleto: use `border: 0` no CSS. E `allowfullscreen` ainda funciona, mas `allow="fullscreen"` faz o mesmo.

Para o vídeo acompanhar a largura da tela:

```css
iframe { width: 100%; height: auto; aspect-ratio: 16 / 9; border: 0; }
```

## sandbox — limitar o que o conteúdo pode fazer

```animacao
iframe-com-sandbox
```

```html
<iframe src="https://widget.exemplo.com" title="Previsão do tempo"
        sandbox="allow-scripts"></iframe>
```

Só com `sandbox`, sem valor, **tudo é bloqueado**: scripts, formulários, janelas novas. Cada palavra devolve uma permissão.

- **`allow-scripts`:** pode rodar JavaScript.
- **`allow-forms`:** pode enviar formulários.
- **`allow-popups`:** pode abrir janelas.
- **`allow-same-origin`:** mantém a origem dele, com cookies e armazenamento.

> [!nao] allow-scripts com allow-same-origin em página do seu site
>
> Se o conteúdo vem do **mesmo domínio** que a sua página, as duas permissões juntas deixam ele remover o próprio `sandbox`.

Os quadros de **Resultado** desta trilha são iframes com `sandbox`: mostram o exemplo e não rodam nenhum script.

## Nem todo site deixa

Muitos sites recusam ser incorporados, com o cabeçalho `Content-Security-Policy: frame-ancestors`. Isso evita o **clickjacking**, em que uma página maliciosa cobre outra para roubar cliques. O quadro fica vazio, e não há o que fazer do seu lado.
