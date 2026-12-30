> [!definicao]
>
> O **relatório** é o produto do teste. Traz um **resumo** para quem decide, os **achados** com prova e correção para quem conserta, e o **alcance**: o que foi e o que não foi testado.

> [!analogia] A letra do médico
>
> A consulta foi ótima, o diagnóstico, certeiro. Na farmácia, três pessoas viram a receita de lado e ninguém consegue ler. O remédio certo não chegou. Do ponto de vista de quem está com dor, foi como não ter ido.

```animacao
letra-do-medico
```

## Dois leitores

| | Marta, que decide | Leo, que conserta |
| --- | --- | --- |
| Lê | a primeira página | o achado dele |
| Quer saber | quanto isso dói, e quanto custa | onde é, e como repetir |
| Não quer | sigla | “implementar boas práticas” |

Escreva a página da Marta **por último**, com calma. Ela é a única que todo mundo vai ler.

## Um achado completo

```text achado-03.md
A-03  Um aluno consegue ler o boletim de outro            ALTA

O QUE ACONTECE
Quem está logado como aluno abre o boletim de qualquer colega
trocando o número no endereço.

POR QUE IMPORTA
Notas de 412 alunos, muitos menores de idade, ficam ao alcance de
qualquer conta. Se ocorrer de fato, pode exigir aviso à ANPD.

ONDE
GET /boletins/{numero}, portal 1.8.2, homologação

COMO REPETIR
1. Entrar com teste-aluno-1
2. Abrir o boletim 502, que é de teste-aluno-2
3. Vem 200. Deveria vir 404

CAUSA
A função confere se há sessão, mas não de quem é o boletim.

COMO CONSERTAR
Comparar o dono do boletim com a conta da sessão, no servidor,
em um ponto único usado por todas as funções de /boletins.
Teste automático: conta A pedindo dado de B espera 404.

COMO PERCEBER ENQUANTO ISSO
Alerta para a mesma conta pedindo mais de 5 boletins diferentes.
```

As sete partes têm uma razão. **Causa** e **conserto** separados evitam o remendo. **Como perceber enquanto isso** dá à defesa algo para hoje, já que a correção sai na sexta.

O título é uma frase que um pai entenderia. “IDOR em endpoint REST” vai dentro, nas referências.

## Gravidade sem teatro

A nota CVSS ajuda a comparar, e não conhece a escola. Combine duas perguntas: **quão fácil** e **quanto dói aqui**. E resista à tentação de subir tudo para “crítica”. Quem recebe quinze críticas não conserta nenhuma.

## Conferir antes de enviar

Um programa pequeno pega o esquecimento, que é o erro mais comum:

```json achados.json
[
  {"id": "A-01", "titulo": "Cópia antiga do site baixável por qualquer pessoa", "gravidade": "alta", "onde": "/backup-2024.zip", "repetir": "abrir o endereço sem entrar", "causa": "pasta inteira publicada", "conserto": "publicar só o resultado da montagem"},
  {"id": "A-02", "titulo": "Vulnerabilidade de configuração", "gravidade": "media", "onde": "servidor web", "repetir": "", "causa": "padrão do instalador", "conserto": "aplicar boas práticas"},
  {"id": "A-03", "titulo": "Um aluno consegue ler o boletim de outro", "gravidade": "alta", "onde": "GET /boletins/{numero}", "repetir": "conta 1 pede boletim da conta 2", "causa": "falta conferir o dono", "conserto": ""}
]
```

```py revisa.py
import json

VAGO = ("boas práticas", "melhorar a segurança", "vulnerabilidade de", "configurar corretamente")
for a in json.load(open("achados.json")):
    p = [f"falta '{c}'" for c in ("onde", "repetir", "causa", "conserto") if not a[c].strip()]
    p += [f"vago em '{c}'" for c in ("titulo", "conserto") if any(v in a[c].lower() for v in VAGO)]
    print(f"{a['id']}  {'; '.join(p) or 'ok'}")
```

O resultado:

```text saída
A-01  ok
A-02  falta 'repetir'; vago em 'titulo'; vago em 'conserto'
A-03  falta 'conserto'
```

## A página da Marta

```text
O portal resiste bem a quem está de fora. O risco está em quem já tem
conta: um aluno consegue ler dados de outros.

Três ações resolvem o que é grave, em cerca de duas semanas:
  1. conferir o dono em todas as consultas (Leo, 3 dias)
  2. tirar a cópia antiga do ar (Eva, hoje)
  3. trocar as senhas que estavam nela (Eva, hoje)

O que funcionou: a equipe percebeu a varredura em 12 minutos.
O que não testamos: o aplicativo e o sistema de cobrança.
```

Repare no quarto bloco. **Dizer o que está bom** não é gentileza. Mostra o que não pode ser cortado no próximo orçamento.

## Cuidar do arquivo

- [ ] Cifrado, com senha enviada por **outro** caminho.
- [ ] Sem senha, chave ou dado pessoal. Nem borrado: borrão se desfaz. Use tarja cheia, na imagem salva de novo.
- [ ] Lista de quem recebeu.
- [ ] Versão e data em todas as páginas.
- [ ] Prazo para destruir as cópias de quem testou.

> [!nao] Achados de exemplo
>
> O portal e os números são fictícios. O modelo pode ser copiado à vontade.

> [!atencao] Peça para outra pessoa repetir
>
> Entregue só o “como repetir” a alguém que não participou. Se travar no passo 2, quem vai consertar também travaria.

## Fontes

- [OWASP WSTG: escrever o relatório](https://owasp.org/www-project-web-security-testing-guide/)
- [FIRST: CVSS 4.0](https://www.first.org/cvss/v4-0/)
