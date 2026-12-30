> [!definicao]
>
> **Portfólio** é um conjunto pequeno de trabalhos que alguém pode abrir e entender sem você por perto. **Write-up** é o relato de como você resolveu um desafio, com o raciocínio junto.

> [!analogia] A pasta do marceneiro
>
> Ele não leva o serrote para a conversa. Leva fotos de três móveis: a estante torta que virou reta, o berço com o detalhe do encaixe, a mesa que coube no canto impossível. Ao lado de cada uma, uma frase: “o cliente precisava de…”.

```animacao
pasta-do-marceneiro
```

## Os três que funcionam

**1. Algo que você montou.** Um laboratório com duas máquinas, registros indo para um lugar só e um alerta que toca. Mostra que você liga as peças.

**2. Algo que você investigou.** Um conjunto de registros, uma pergunta, uma linha do tempo e uma conclusão. Mostra que você pensa.

**3. Algo que você consertou ou escreveu.** Uma regra de detecção com teste, um script de auditoria, uma correção aceita em projeto aberto. Mostra que você termina.

Para governança, troque por: uma análise de risco de empresa fictícia, uma política de uma página que alguém entenderia, e um mapa de dados.

## A primeira tela

Quem avalia abre o seu repositório entre duas reuniões. A primeira tela do README precisa responder a quatro perguntas:

```text README.md
# Quem entrou de madrugada?

**Pergunta.** Dá para perceber, em 5 minutos, um login fora do costume
em um servidor pequeno, sem gastar com ferramenta?

**Resposta curta.** Dá. A regra pegou 9 de 10 casos de teste
e tocou à toa 2 vezes em 30 dias de registro fictício.

![linha do tempo do teste](imagens/linha.png)

**O que há aqui.** 1 regra Sigma, 1 script Python, 30 dias de log inventado,
12 testes. Para rodar: `python3 testar.py` (menos de 10 segundos).

**O que deu errado.** Na primeira versão, o horário de verão de outro país
virou alarme toda manhã. O conserto está em `docs/fusos.md`.

**O que eu faria depois.** Juntar com a lista de férias do RH.
```

Compare com o README mais comum do mundo, *“Projeto de SIEM com Wazuh, Docker e Python”*. Ele diz com o quê, e não diz por quê.

A parte “o que deu errado” parece fraqueza e é a que gera conversa na entrevista. Só quem fez sabe contar.

## Antes de publicar

Portfólio de segurança que vaza segredo é um portfólio curioso. Um verificador curto olha a pasta:

```py antes.py
import re
from pathlib import Path

OLHAR = {
    "segredo": r"(?i)(senha|token|secret|api_?key)\s*[=:]\s*['\"]?\S{6,}",
    "e-mail": r"[\w.]+@[\w-]+\.[\w.]+",
    "empresa real": r"(?i)empresa onde trabalho|meu cliente|produção",
}
for arquivo in sorted(Path("projeto").rglob("*")):
    if arquivo.is_file():
        for n, linha in enumerate(arquivo.read_text().splitlines(), 1):
            for nome, padrao in OLHAR.items():
                if re.search(padrao, linha):
                    print(f"{arquivo}:{n}  {nome}: {linha.strip()[:48]}")
faltam = [f for f in ("README.md", "LICENSE", ".gitignore") if not Path("projeto", f).exists()]
print("faltam:", ", ".join(faltam) or "nada")
```

O resultado:

```text saída
projeto/amostra.csv:1  e-mail: maria.souza@empresa-real.example,ok
projeto/config.py:2  segredo: senha = "Lab-2027-exemplo"
projeto/docs/notas.md:1  empresa real: Teste feito com o portal da empresa onde trabalh
faltam: LICENSE, .gitignore
```

Três linhas para revisar e dois arquivos para criar. Se o segredo já foi para o histórico do Git, apagar o arquivo não resolve: troque a senha. Um verificador completo está em [barrar segredos antes do commit](/conceitos/barrar-segredos-antes-do-commit).

## CTFs, sem exagero

Um [CTF](/conceitos/como-resolver-um-ctf) prova curiosidade e persistência. Não prova que você sabe trabalhar em equipe, escrever para um diretor ou escolher prioridade. Por isso, dois ou três bons relatos valem mais que a posição no placar.

Um relato que se lê até o fim:

1. o que o desafio pedia, em uma frase;
2. a primeira ideia, e por que ela falhou;
3. a pista que mudou o rumo;
4. a solução;
5. **como alguém se defenderia disso**. Quase ninguém escreve esta parte. Escreva.

Respeite as regras: várias plataformas proíbem publicar soluções de máquinas ainda ativas. Confira antes.

## O que nunca entra

- [ ] Falha encontrada em sistema de alguém, sem autorização **e** sem combinar a publicação.
- [ ] Qualquer coisa do trabalho atual: tela, nome, endereço, “só um pedacinho”.
- [ ] Dados de pessoas reais, mesmo “públicos”.
- [ ] Ferramenta de ataque sem contexto. Ela responde à pergunta errada sobre você.
- [ ] Texto copiado ou gerado que você não saberia explicar. Vão perguntar.

Sobre o último: usar inteligência artificial para revisar o texto é normal. Só publique o que você defende em voz alta.

## Um mês para o primeiro

| Semana | Tarefa |
| --- | --- |
| 1 | escolher **uma** pergunta pequena, que caiba em uma frase |
| 2 | fazer funcionar, feio mesmo |
| 3 | testar, medir, anotar os erros |
| 4 | escrever o README, pedir a alguém de fora para ler, publicar |

Se a pessoa de fora não entender a primeira tela, o problema é do texto, e nunca dela.

> [!nao] A escola e os números são de exemplo
>
> O README acima é um modelo. No seu, coloque só resultado que você mediu.

> [!atencao] Fixe três, arquive o resto
>
> No GitHub, dá para fixar repositórios no perfil. Três bons ali em cima fazem mais por você do que quarenta pela metade.

## Fontes

- [GitHub: sobre o arquivo README](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)
