> [!definicao]
>
> A mesma pessoa pode ter três abas do seu site abertas. **`BroadcastChannel`** é um canal por onde elas trocam mensagens, sem passar pelo servidor.

> [!analogia] Os rádios da equipe
>
> Cada funcionário tem um rádio sintonizado na **mesma frequência**. O Léo diz "acabou a uva", e todos ouvem, menos o próprio Léo, que já sabe. Quem está em **outra frequência** não escuta nada. E quem ligou o rádio depois perdeu o aviso.

```animacao
radios-da-equipe-js
```

## Duas abas

```html aba.html
<script>
  const canal = new BroadcastChannel('loja')
  const nome = new URLSearchParams(location.search).get('aba') ?? 'primeira'

  canal.addEventListener('message', (e) => console.log(`[${nome}] ouviu:`, JSON.stringify(e.data)))
  window.avisar = (dados) => canal.postMessage(dados)
</script>
```

Com duas abas abertas, a primeira avisa que a pessoa saiu da conta, e depois a segunda avisa que o tema mudou:

```text saída
[segunda] ouviu: {"tipo":"saiu"}
[primeira] ouviu: {"tipo":"tema","valor":"escuro"}
```

Cada uma ouviu só **a outra**. E chegou um objeto de verdade, sem JSON no meio.

## Pelo localStorage

```html storage.html
<script>
  addEventListener('storage', (e) => console.log(e.key, ':', e.oldValue, '→', e.newValue))
</script>
```

Com a outra aba gravando `claro` e depois `escuro`:

```text saída
tema : null → claro
tema : claro → escuro
```

O aviso chega nas **outras** abas, e não na que gravou. É prático quando você já guardaria o valor de qualquer forma.

| | BroadcastChannel | Evento storage |
| --- | --- | --- |
| Leva | Objetos | Só texto |
| Fica guardado | Não | Sim |
| Aba aberta depois | Não recebe | Lê o valor atual |
| Alcança workers | Sim | Não |

## Usos que fazem diferença

- **Sair em todas.** Ao sair em uma aba, as outras voltam para a entrada.
- **Carrinho igual** em todas as abas.
- **Uma só trabalha.** Para decidir qual aba faz a sincronização, existe `navigator.locks`, feito para isso.

> [!atencao] O canal é do site, e não da pessoa
>
> Ele não atravessa computadores nem navegadores diferentes. Para avisar o celular, é preciso o servidor. E chame `canal.close()` quando a tela não precisar mais ouvir.
