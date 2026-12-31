> [!definicao]
>
> Você **adiciona** o domínio no projeto, e a Vercel responde com os **registros DNS** que faltam criar no lugar onde ele foi comprado.

> [!analogia] O crachá do evento
>
> A organização põe o seu nome na lista e entrega um **papel com o número do portão**. Cada pessoa recebe um papel. Usar o do colega leva você ao portão errado.

```animacao
cracha-do-evento-vercel
```

## Passo a passo

1. No projeto, abra **Settings** e **Domains**.
2. Clique em **Add Existing** e escreva `exemplo.com`.
3. Aceite a sugestão de incluir `www.exemplo.com`.
4. A tela mostra os registros. Eles têm esta forma:

| Nome | Tipo | Valor |
| --- | --- | --- |
| `@` | `A` | Um número IP mostrado na tela |
| `www` | `CNAME` | Um nome mostrado na tela |

5. Crie os dois no painel do registrador e apague os antigos com o mesmo nome.
6. Volte e espere os avisos sumirem.

## Pelo terminal

```bash
vercel domains add www.exemplo.com recados
vercel domains verify www.exemplo.com
```

Passe sempre o nome do projeto. Sem ele, o domínio raiz entra no time e não é ligado a projeto nenhum. O `verify` explica o que falta consertar.

## "Invalid Configuration"

```ramos
O aviso não some
Passou menos de uma hora -> espere, o DNS é lento
dig mostra o valor antigo -> o registro velho ainda está lá
dig mostra o valor certo -> atualize a tela
O domínio usa proxy da Cloudflare -> desligue a nuvem laranja nesse registro
```

```bash
dig +short exemplo.com
dig +short www.exemplo.com
```

## Um domínio só para testes

Dá para ligar um subdomínio a uma branch: `teste.exemplo.com` mostra sempre o preview da branch `teste`. Configure ao adicionar o domínio, escolhendo o ambiente.

> [!sim] Deixe a raiz e o www combinados
>
> Um deles é o principal, e o outro redireciona. Os buscadores entendem como um site só.

> [!nao] Trocar os servidores de nome sem copiar o resto
>
> O e-mail do domínio depende de registros que ficam no DNS antigo.

> [!atencao] Domínio preso em outra conta
>
> Se o nome já foi usado em outro time da Vercel, ela pede um registro `TXT` para provar que é seu. Crie e tente de novo.
