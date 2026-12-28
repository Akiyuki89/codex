> [!definicao]
>
> Um **CIS Benchmark** é um guia de configuração segura para um produto: um para o Ubuntu, outro para o Windows Server, outro para o PostgreSQL. Quem publica é o **CIS**, uma organização sem fins lucrativos, com ajuda de especialistas voluntários. São mais de cem guias, e o PDF é gratuito.

> [!analogia] O checklist do piloto
>
> O piloto tem vinte anos de profissão e sabe ligar o avião dormindo. Mesmo assim, antes de cada voo, lê uma **lista** em voz alta: “combustível… conferido; flaps… conferido”. A lista não existe porque ele é ruim. Existe porque gente boa **esquece**, ainda mais em dia corrido. E cada linha dela costuma ter uma história triste por trás. O guia do CIS é essa lista, para sistemas.

```animacao
checklist-do-piloto-cy
```

## Como é um item

Todo item tem as mesmas partes. Este exemplo foi escrito por nós, no formato de um guia:

```ramos
Desligar a entrada por senha no SSH
Nível: 1, servidor
Por quê: senhas podem ser adivinhadas, e chaves não
Conferir: sshd -T mostra passwordauthentication no
Corrigir: PasswordAuthentication no, e recarregar o serviço
Impacto: quem não tem chave deixa de entrar
Valor de fábrica: yes
```

A parte mais valiosa é o **impacto**. Ela conta o que pode quebrar **antes** de quebrar.

## Os perfis

| Perfil | Para quem | Efeito |
| --- | --- | --- |
| **Nível 1** | Todo mundo | Diminui os riscos e quase não atrapalha o uso |
| **Nível 2** | Onde a segurança pesa mais que o conforto | Pode desligar coisas que alguém usa |
| **STIG** | Quem precisa seguir as regras do governo dos Estados Unidos | Junta os itens exigidos por elas |

Comece pelo nível 1. Muita empresa boa nunca sai dele.

## Usar sem sofrer

```fluxo
Baixe o guia da versão exata do seu produto
Rode uma ferramenta que confere os itens, sem corrigir nada
Separe em: já está certo, vou corrigir, não se aplica, aceito o risco
Teste as correções em uma máquina igual, que ninguém usa
Aplique em ondas e rode a conferência de novo
```

Para conferir, há opções livres e pagas:

- **OpenSCAP**, livre, comum no Red Hat e parentes.
- **Lynis**, livre, para um olhar geral. Ele não segue o guia item a item.
- **CIS-CAT**, do próprio CIS.
- **docker-bench-security** e **kube-bench**, livres, para contêineres e clusters.

## A exceção bem-feita

Alguns itens não vão caber. Tudo bem, desde que fique escrito:

| Item | Por que não | O que fazemos no lugar | Dono | Até |
| --- | --- | --- | --- | --- |
| Bloquear USB | O caixa lê o cartão do fiscal por USB | Só aquele aparelho é aceito, e o uso é anotado | Beto | 30/06 |

Sem dono e sem prazo, não é exceção. É esquecimento.

## Na família Microsoft

A Microsoft publica as **security baselines**, pacotes de configurações recomendadas para o Windows, o Edge e o Microsoft 365. Elas vêm prontas para importar como política de grupo ou no Intune, o que poupa bastante digitação. As recomendações se parecem muito com as do CIS. Escolha **uma** das duas como base, para não ter duas verdades.

> [!nao] Perseguir 100%
>
> O último pedaço costuma ser formado por itens que não fazem sentido no seu caso, ou que quebram algo. Um 88% com doze exceções bem explicadas vale mais que um 100% que ninguém consegue manter.

> [!atencao] O guia envelhece
>
> Cada versão do guia vale para uma versão do produto. Atualizou o sistema? Baixe o guia novo. Itens antigos podem ter virado padrão de fábrica, ou ter deixado de existir.
