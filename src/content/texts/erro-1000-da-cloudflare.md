> [!definicao]
>
> Os erros **1xxx** são recados que a **própria Cloudflare** escreve na página, com um número de quatro dígitos. Nos erros 520 a 526 o servidor falhou. Aqui, em geral, o pedido **nem chegou** a ele: o DNS está errado, uma regra barrou ou um Worker quebrou.

> [!analogia] A carta que volta
>
> O correio devolve a carta com um carimbo. **"Endereço inexistente"**, **"destinatário recusou"**, **"mudou-se"**. O carimbo é do correio, e não do destinatário. Ler o carimbo é mais rápido que mandar a carta de novo.

```animacao
carta-que-volta-cloudflare
```

## O número escondido

O navegador recebe um código HTTP comum. O número 1xxx está **no texto** da página:

| Na página | Código HTTP |
| --- | --- |
| 1000, 1006, 1010, 1020 | 403 |
| 1001 | 409 |
| 1015 | 429 |
| 1016, 1033 | 530 |
| 1101 | 500 |
| 1102 | 503 |

Nos seus logs você verá só o da direita. **530** quer dizer: "leia o corpo da resposta, há um 1xxx lá".

## O erro 1000: apontar para si mesmo

O texto diz *DNS points to prohibited IP*. O registro A do seu domínio aponta para um **IP da Cloudflare**, e não para o seu servidor. A borda tentaria visitar a borda, para sempre.

Acontece quando alguém consulta o próprio domínio com `dig`, vê o IP da Cloudflare e o copia para o painel. O conferidor abaixo pega o erro numa zona de exemplo, com três das faixas públicas da Cloudflare:

```js conferir.mjs
import { BlockList } from "node:net";
const cloudflare = new BlockList();
cloudflare.addSubnet("104.16.0.0", 13);
cloudflare.addSubnet("172.64.0.0", 13);
cloudflare.addSubnet("188.114.96.0", 20);

const zona = [
  { nome: "www", tipo: "A", valor: "203.0.113.50" },
  { nome: "blog", tipo: "A", valor: "104.16.132.229" },
  { nome: "loja", tipo: "A", valor: "192.168.0.10" },
];
for (const r of zona) {
  const aviso = cloudflare.check(r.valor) ? "erro 1000: é um IP da Cloudflare"
    : /^(10\.|192\.168\.)/.test(r.valor) ? "é um IP de rede interna, ninguém de fora chega"
    : "ok";
  console.log(r.nome.padEnd(5), r.valor.padEnd(15), aviso);
}
```

O resultado:

```text saída
www   203.0.113.50    ok
blog  104.16.132.229  erro 1000: é um IP da Cloudflare
loja  192.168.0.10    é um IP de rede interna, ninguém de fora chega
```

O conserto: descobrir o IP verdadeiro no painel da hospedagem e trocar o registro.

## Os outros, por família

**DNS e endereço**

| Erro | Quer dizer | O que fazer |
| --- | --- | --- |
| **1001** | O nome não leva a lugar nenhum | Conferir se o CNAME de destino existe |
| **1003** | Alguém abriu um IP da Cloudflare direto | Usar o nome do site |
| **1016** | O destino do CNAME não responde no DNS | Corrigir ou apagar o registro |
| **1034** | O IP é reservado, como `1.1.1.1` | Usar o IP do seu servidor |

**Uma regra barrou**

| Erro | Quer dizer | O que fazer |
| --- | --- | --- |
| **1006, 1007, 1008, 1106** | O IP foi banido | O dono olha os eventos de segurança |
| **1010** | O programa não parece um navegador | Conferir o *Browser Integrity Check* |
| **1015** | Pedidos demais | Esperar; o dono revê o limite |
| **1020** | Uma regra negou | Procurar o Ray ID nos eventos |

**Peças da Cloudflare**

| Erro | Quer dizer | O que fazer |
| --- | --- | --- |
| **1033** | O túnel está desligado | Ligar o `cloudflared` no servidor |
| **1101** | O Worker quebrou com um erro no código | Ler os logs do Worker |
| **1102** | O Worker passou do limite de processador ou memória | Reduzir o trabalho por pedido |

## Sou visitante. E agora?

```ramos
O que o número pede?
A Cloudflare não libera acesso por conta própria
1006, 1020 ou 1010 -> só o dono do site resolve; mande o Ray ID a ele
1015 -> espere alguns minutos sem recarregar
1016, 1001 ou 1033 -> o site está com defeito; avise o dono
VPN ligada -> desligue e tente de novo
```

> [!nao] A lista muda
>
> Em dezembro de 2026, bloqueios de regras próprias e gerenciadas mostram a página de bloqueio do WAF, e não mais o 1020. Ele continua em outros recursos, como a validação de esquema de API. Artigos antigos dizem o contrário.

> [!atencao] Endereço de mentira para site sem servidor
>
> Se tudo é respondido por uma regra ou por um Worker, o registro ainda precisa existir. Use um endereço reservado para isso, como `192.0.2.0` ou `100::`, com nuvem laranja. Nunca `1.1.1.1`: hoje ele dá erro 1034.
