> [!definicao]
>
> O **Mural do bairro** é um site em que os vizinhos publicam avisos: evento, venda e achado. O programa é pequeno. O desafio está em volta dele: **publicar várias vezes ao dia sem que ninguém perceba**.

> [!analogia] Trocar o pneu com o carro andando
>
> Com quatro rodas, impossível. Com **rodas de sobra**, dá: levanta uma, troca, desce, e só então mexe na outra. As duas cópias da API são as rodas de sobra.

```animacao
rodas-de-sobra-mural
```

## O pedido do cliente

| Exigência | Como vamos medir |
| --- | --- |
| Publicar versão nova sem sair do ar | Contar erros durante a troca |
| Versão com defeito não chega aos vizinhos | Publicar uma quebrada de propósito |
| Clicar duas vezes não duplica o aviso | Mandar o mesmo pedido duas vezes |
| Aguentar 100 mil avisos | Medir tempo e tamanho da resposta |
| Uma cópia cair não derruba o site | Matar uma com visitas chegando |

## O desenho

**Um aviso, do celular ao banco**

```fluxo
O navegador abre mural.exemplo.com, na Netlify
Ele chama /api/avisos no mesmo endereço
A Netlify repassa para api.mural.exemplo.com
No VPS, o Caddy recebe e cuida do HTTPS
Ele escolhe uma cópia saudável: azul ou verde
A cópia fala com o Postgres
```

## O que cada peça resolve

| Peça | Por que está aqui |
| --- | --- |
| **Netlify** | Front grátis, perto do visitante, com preview por branch |
| **Repasse de `/api`** | O navegador vê um site só: sem CORS |
| **Caddy** | HTTPS automático e escolha entre as cópias |
| **Duas cópias da API** | Uma atende enquanto a outra troca |
| **Postgres** | A verdade fica em um lugar só |

## O resultado, em uma tabela

| Situação testada | Respostas certas | Erros |
| --- | --- | --- |
| Troca de versão, duas cópias | 156.603 | **0** |
| Troca de versão, uma cópia só | 50.406 | 10 |
| Versão quebrada, barrada e desfeita | 290.998 | **0** |
| Uma cópia morta de repente | 73.547 | **0** |

O laboratório é um computador só, com contêineres. Os números servem para **comparar** os casos entre si, e não para prever o seu servidor.

## Os próximos tópicos

1. [Arquitetura](/conceitos/mural-no-ar-arquitetura): as camadas e as pastas.
2. [A API](/conceitos/mural-no-ar-api): o código, com a chave que evita duplicar.
3. [A publicação](/conceitos/mural-no-ar-publicacao): Compose, Caddy e o script.
4. [As falhas](/conceitos/mural-no-ar-falhas): o que quebramos, e o que aconteceu.
5. [O desempenho](/conceitos/mural-no-ar-desempenho): de 21 MB a menos de 1 KB.
6. [Testes e entrega](/conceitos/mural-no-ar-testes-e-entrega): do push ao ar.

> [!atencao] Quer só a versão curta?
>
> Um VPS com [Compose](/conceitos/front-api-e-banco-com-compose-no-vps) resolve a maioria dos projetos. Este aqui é para quando dez segundos fora do ar incomodam alguém.
