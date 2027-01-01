> [!definicao]
>
> O **ciclo de vida** são os momentos importantes na vida do elemento. O navegador chama um método seu em cada um: quando ele **entra** na página, quando **sai** e quando um **atributo** muda.

> [!analogia] O inquilino
>
> Ao **entrar**, liga a luz e o gás. Ao **sair**, precisa **desligar tudo**, ou a conta continua chegando. E, se o síndico trocar o número da porta, ele recebe um **aviso** para mudar a plaquinha. Só que o síndico avisa apenas do que o inquilino **pediu para ser avisado**.

```animacao
inquilino-do-predio-js
```

## Os avisos, na ordem

```html vida.html
<h1>Relógio</h1>
<script>
  class RelogioVivo extends HTMLElement {
    static observedAttributes = ['cor']

    connectedCallback() {
      console.log('entrou na página')
      this.timer = setInterval(() => {}, 1000)
    }
    disconnectedCallback() {
      console.log('saiu, desligando o relógio')
      clearInterval(this.timer)
    }
    attributeChangedCallback(nome, antes, agora) {
      console.log(`${nome}: ${antes} → ${agora}`)
    }
  }
  customElements.define('relogio-vivo', RelogioVivo)

  const r = document.createElement('relogio-vivo')
  r.setAttribute('cor', 'rosa')
  document.body.append(r)
  r.setAttribute('cor', 'verde')
  r.setAttribute('tamanho', 'grande')
  r.remove()
</script>
```

O resultado:

```text saída
cor: null → rosa
entrou na página
cor: rosa → verde
saiu, desligando o relógio
```

Repare em duas coisas. O atributo avisou **antes** de o elemento entrar. E `tamanho` não avisou, porque não está na lista.

| Método | Quando | Use para |
| --- | --- | --- |
| `constructor` | Ao ser criado | Valores iniciais |
| `connectedCallback` | Ao entrar na página | Desenhar, ligar ouvintes |
| `attributeChangedCallback` | Atributo observado mudou | Atualizar a tela |
| `disconnectedCallback` | Ao sair | Desligar relógios e ouvintes |

## Atributo e propriedade andando juntos

Quem escreve HTML usa atributo; quem escreve JavaScript prefere propriedade. Faça uma conversar com a outra:

```html juntos.html
<barra-progresso valor="30"></barra-progresso>
<script>
  class BarraProgresso extends HTMLElement {
    static observedAttributes = ['valor']
    get valor() {
      return Number(this.getAttribute('valor') ?? 0)
    }
    set valor(v) {
      this.setAttribute('valor', v)
    }
    attributeChangedCallback() {
      this.textContent = `${this.valor}%`
    }
  }
  customElements.define('barra-progresso', BarraProgresso)

  const b = document.querySelector('barra-progresso')
  console.log(b.textContent)
  b.valor = 80
  console.log(b.textContent, b.outerHTML)
</script>
```

O resultado:

```text saída
30%
80% <barra-progresso valor="80">80%</barra-progresso>
```

O **atributo** é a fonte, e a propriedade só lê e escreve nele. Assim nunca discordam.

> [!atencao] Entrar pode acontecer várias vezes
>
> Mover o elemento de lugar dispara saída **e** entrada de novo. Se o `connectedCallback` acrescenta um botão com `append`, aparecem dois. Use `replaceChildren` ou confira se já foi montado.
