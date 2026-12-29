> [!definicao]
>
> A **superfície de ataque** é o conjunto de **todos os pontos** em que alguém de fora consegue mandar algo para dentro ou tirar algo de lá: uma porta de rede, um formulário, uma chave de API, o e-mail da secretaria, a recepção.

> [!analogia] A cerca do galinheiro
>
> A **raposa** não precisa derrubar a cerca. Ela dá a volta, devagar, e procura **um** buraco. Uma cerca de vinte metros com dois portões dá para vigiar. Uma de duzentos, com nove portões, três deles “de quando tinha cabra”, ninguém vigia. O conserto mais barato é **fechar portão que ninguém usa**.

```animacao
cerca-do-galinheiro-cy
```

## Três partes

| Parte | No portal da escola |
| --- | --- |
| **Digital** | Site, API, subdomínios, portas, bibliotecas, contas na nuvem, integrações |
| **Física** | Computador da sala dos professores, ponto de rede no corredor, pen drive |
| **Humana** | Quem atende o telefone, quem aprova cadastro, quem redefine senha |

A maioria dos inventários para na primeira linha.

## O inventário do portal

Preencha com quem conhece o sistema, e não só com ferramenta:

| O que está exposto | Para quem | Precisa? | Decisão |
| --- | --- | --- | --- |
| `portal.example` na 443 | Internet | Sim | Manter e vigiar |
| `teste.portal.example` | Internet | Não | **Tirar da internet hoje** |
| Painel de administração | Internet | Só a equipe | Atrás da [VPN](/conceitos/vpn), com MFA |
| Banco na 5432 | Rede interna toda | Só a API | Restringir por [segmento](/conceitos/segmentacao-de-rede) |
| API antiga, `/v1` | Internet | Um aplicativo velho | Marcar data para desligar |
| 3 contas de ex-funcionários | Internet | Não | **Desativar hoje** |
| Redefinir senha por telefone | Qualquer pessoa | Sim, com mudança | Ligar de volta no número cadastrado |

A quarta coluna é a que importa. Inventário sem decisão é só uma lista.

## A ordem das perguntas

**Para cada item exposto**

```fluxo
Alguém ainda usa? Se não, desligue
Precisa ser para todos? Se não, restrinja
Precisa de tudo isso? Se não, tire funções
Só agora: proteja e vigie o que sobrou
```

Proteger vem **por último**. Uma função desligada não tem falha a corrigir, não gera alerta e não acorda ninguém.

## Onde ela cresce sem ninguém ver

- **Ambiente de teste** com dados copiados da produção e senha fraca.
- **Biblioteca** instalada por causa de uma função, com outras cinquenta junto.
- **Integração** com uma empresa que nem atende mais a escola, e a chave continua valendo.
- **Endereço de DNS** que aponta para um serviço cancelado. Outra pessoa pode registrar aquele serviço e falar em seu nome.
- **Mensagem de erro** detalhada, que conta a versão e o caminho dos arquivos.

## Medir para saber se melhora

Escolha poucos números, sempre os mesmos:

| Medida | Em novembro | Em dezembro |
| --- | --- | --- |
| Endereços na internet | 9 | 5 |
| Portas abertas para fora | 14 | 6 |
| Contas sem uso há 90 dias | 23 | 4 |
| Integrações sem dono | 3 | 0 |

É um exemplo fictício. O [verificador de portas](/conceitos/verificador-de-portas-do-laboratorio) faz a segunda linha sozinho, para o que é seu.

- [ ] Existe uma lista, e ela tem menos de um mês
- [ ] Toda exposição tem dono e motivo
- [ ] Quem sai da escola perde o acesso no **mesmo dia**
- [ ] Desligar um sistema inclui apagar o DNS, as chaves e as contas

> [!nao] Esconder no lugar de fechar
>
> Mudar o painel para `/painel-secreto-2027` só atrasa. Endereços aparecem em histórico, em links e em registros públicos de certificados. Esconder pode somar, e nunca substitui o login e a restrição de rede.

> [!atencao] Fornecedor também é superfície
>
> Se a empresa do boletim eletrônico tem acesso ao seu banco, a falha **dela** entra pela sua porta. Peça o mínimo de acesso, com prazo, e saiba como cortar em uma tarde, sem derrubar o portal.
