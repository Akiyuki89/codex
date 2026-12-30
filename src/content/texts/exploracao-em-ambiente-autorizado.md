> [!definicao]
>
> Em um teste autorizado, **exploração** é demonstrar que uma falha confirmada **pode ser usada**, de forma controlada, para que ninguém discuta se ela é real. O nome técnico do resultado é **evidência**.

> [!analogia] A colherinha que prova a sopa
>
> Para saber se está salgada, basta uma colherinha. Ninguém precisa tomar a panela. E quem prova não mexe no fogo, não joga pimenta e não serve os convidados. Volta e diz: “está salgada, e eu provei daqui”.

```animacao
colherinha-da-sopa
```

## A escada da prova

Suba só até o degrau que convence:

| Degrau | Prova | Quando basta |
| --- | --- | --- |
| 1 | a **versão** e o aviso do fabricante | falha conhecida, sistema crítico |
| 2 | a **configuração** lida por dentro | acesso de administrador disponível |
| 3 | um **comportamento** inofensivo diferente | falha no próprio sistema |
| 4 | acesso a **um** dado inventado, com duas contas de teste | falha de permissão |
| 5 | demonstração completa | só com conversa, janela e cópia pronta |

A maioria das correções sai no degrau 3 ou 4. O quinto rende uma boa história e quase nunca muda a decisão.

## Como se parece uma boa evidência

Uma falha de permissão no portal de teste, com alunos inventados:

```text evidencia.md
ACHADO     Aluno lê o boletim de outro aluno
AMBIENTE   homologação, versão 1.8.2, dados inventados
CONTAS     teste-aluno-1 (boletim 501) e teste-aluno-2 (boletim 502)
PASSOS     1. entrar com teste-aluno-1
           2. abrir o próprio boletim: resposta 200, esperado
           3. pedir o boletim 502 com a mesma sessão: resposta 200
ESPERADO   passo 3 responde 403 ou 404
PROVA      captura-07.png, com nomes inventados à vista
NÃO FIZ    não percorri outros números; não testei em produção
QUANDO     13/01/2027 10:22 às 10:26, origem 10.66.9.5
```

A linha **NÃO FIZ** vale ouro. Diz ao cliente o que ainda não se sabe, e protege quem testou.

Note que um registro já provou. Baixar os quatrocentos boletins “para mostrar a gravidade” seria um vazamento, mesmo com contrato assinado.

## O que nunca fazer, mesmo autorizado

- [ ] Abrir, copiar ou fotografar dado pessoal real.
- [ ] Derrubar para provar que cai.
- [ ] Alterar ou apagar registro.
- [ ] Deixar um acesso “para facilitar amanhã”.
- [ ] Rodar código de outra pessoa sem [ler](/conceitos/ler-uma-prova-de-conceito).
- [ ] Continuar quando algo ficou lento.

E o dilema mais comum: você tropeça em dado real no meio do caminho. Pare. Não role a tela. Anote a hora, avise o contato e deixe **ele** decidir.

## O que a defesa deveria ver

Este é o momento mais rico para o Blue Team. Depois de cada prova, compare o diário com os alertas:

| Prova | Sinal esperado |
| --- | --- |
| conta lê registro alheio | mesmo usuário, identificadores que não são dele |
| serviço executa algo novo | processo filho incomum do servidor web |
| entrada com conta de teste | origem e horário fora do costume |

Se o sinal **não** apareceu, há dois consertos a fazer: a falha e o alarme. O segundo costuma ficar fora do relatório, e não deveria.

## Onde aprender a parte prática

Este artigo não traz técnica de exploração. Para treinar com as mãos, em alvos feitos para isso: a [Web Security Academy](https://portswigger.net/web-security), da PortSwigger, para web; as trilhas iniciais do [TryHackMe](https://tryhackme.com/) e do [Hack The Box](https://www.hackthebox.com/) para o resto. Ali, a autorização faz parte do serviço.

> [!nao] Evidência inventada
>
> O portal, os números e as contas são fictícios. O modelo serve para copiar e preencher.

> [!atencao] Pergunte antes do quinto degrau
>
> “Se eu parar aqui, você conserta?” Se a resposta for sim, a prova terminou.

## Fontes

- [NIST SP 800-115](https://csrc.nist.gov/pubs/sp/800/115/final)
- [OWASP WSTG: relatório e evidências](https://owasp.org/www-project-web-security-testing-guide/)
