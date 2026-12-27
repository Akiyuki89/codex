> [!definicao]
>
> O **Well-Architected Framework**, que muita gente ainda chama pelo nome antigo de *Architecture Framework*, é o guia do Google com os princípios para desenhar sistemas na nuvem. Ele é dividido em **seis pilares**.

> [!analogia] A vistoria do apartamento
>
> Antes de comprar, você confere encanamento, fiação, estrutura, segurança, sol e condomínio. Nenhum item sozinho decide. Um apartamento lindo com fiação velha **pega fogo do mesmo jeito**.

```animacao
cobertor-curto-gcp
```

## Os seis pilares

| Pilar | A pergunta de verdade |
| --- | --- |
| **Excelência operacional** | Se quebrar às 3 da manhã, alguém sabe o que fazer? |
| **Segurança, privacidade e conformidade** | Se uma credencial vazar, até onde o invasor chega? |
| **Confiabilidade** | O que o usuário vê quando uma zona cai? |
| **Otimização de custos** | Cada real gasto tem um dono e um motivo? |
| **Desempenho** | Continua rápido com dez vezes mais gente? |
| **Sustentabilidade** | Quanto disso roda ligado à toa? |

Além deles, há **perspectivas**: a mesma lista vista por um assunto, como IA e aprendizado de máquina ou serviços financeiros.

## Domínio de falha

**Domínio de falha** é o conjunto de coisas que param **juntas**. É a ideia mais prática do guia:

| Domínio | O que cai junto | Como sair dele |
| --- | --- | --- |
| Uma VM | Tudo o que roda nela | Grupo com duas ou mais |
| Uma zona | Tudo o que é zonal ali | Recursos regionais |
| Uma região | Tudo o que é regional | Segunda região |
| Um projeto | Cota, permissão, exclusão acidental | Projetos separados |
| Uma versão nova | Todos os usuários ao mesmo tempo | Liberar para 5% primeiro |

A última linha é a que mais derruba sistemas. Prédio pega fogo raramente. **Mudança** acontece toda semana.

## Cada escolha custa alguma coisa

| Você quer | Paga com |
| --- | --- |
| Sobreviver à queda de uma zona | Banco com reserva, pelo dobro do preço |
| Nunca ter partida a frio | Instância ligada sem ninguém usando |
| Tudo privado | Mais peças de rede para cuidar |
| Dados sempre iguais no mundo todo | Escritas mais lentas |

> [!sim] Escreva a troca
>
> Meia página basta: o que decidimos, o que descartamos e por quê. Daqui a um ano, alguém vai perguntar "que ideia foi essa?", e a resposta estará no repositório. Esse registro se chama **ADR**.

## Uma revisão em uma hora

**Pauta da revisão**

```fluxo
Desenhar o caminho de uma requisição
Marcar o que cai junto em cada ponto
Fazer as seis perguntas
Escolher os três maiores riscos
Dar dono e data para cada um
```

> [!nao] Transformar em prova
>
> Uma planilha com 200 perguntas vira burocracia, e ninguém volta para a segunda rodada. Três riscos com dono valem mais que cem respostas "parcialmente".
