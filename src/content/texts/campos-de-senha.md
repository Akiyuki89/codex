> [!definicao]
>
> `type="password"` **esconde na tela** o que a pessoa digita. O atributo `autocomplete` diz ao navegador **o que é o campo**, para ele preencher sozinho.

```html-vivo
<label for="usuario">E-mail</label>
<input type="email" id="usuario" name="email" autocomplete="username" required>

<label for="senha">Senha</label>
<input type="password" id="senha" name="senha"
       autocomplete="current-password" required>
```

```css-oculto
label { display: block; margin: 12px 0 4px; }
label:first-child { margin-top: 0; }
input { padding: 8px; width: 240px; max-width: 100%; box-sizing: border-box; font: inherit; }
```

> [!atencao] Esconder não é proteger
>
> Os pontinhos só evitam que alguém ao lado leia. A senha viaja como texto: use **HTTPS** e, no servidor, guarde apenas o **hash**, com um algoritmo próprio para senhas, como Argon2 ou bcrypt.

## autocomplete — os valores que valem a pena

| Campo | `autocomplete` |
| --- | --- |
| Senha para entrar | `current-password` |
| Senha nova, no cadastro | `new-password` |
| Código recebido por SMS | `one-time-code` |
| Nome completo | `name` |
| E-mail | `email` |
| Telefone | `tel` |
| CEP | `postal-code` |
| Número do cartão | `cc-number` |

Com `new-password`, o navegador **sugere uma senha forte**. Com `one-time-code`, o celular oferece o código que acabou de chegar.

## Regras que ajudam e regras que atrapalham

> [!sim] Ajuda
>
> - `minlength` de 8 ou mais
> - Botão de mostrar a senha
> - Aceitar frases longas

> [!nao] Atrapalha
>
> - `maxlength="12"`
> - Impedir de colar
> - `autocomplete="off"`

Impedir de colar pune justamente quem usa um gerenciador de senhas. E limitar o tamanho em 12 caracteres impede as senhas mais fortes.

Para mostrar a senha, um botão com JavaScript troca o `type` entre `password` e `text`.
