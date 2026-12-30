> [!definicao]
>
> Um **fornecedor invadido** é um incidente que começa **fora** da sua casa e chega por uma porta que você abriu: uma integração, um programa que você instala, os dados que ele guarda por você.

> [!analogia] A diarista que perdeu a bolsa
>
> Ela trabalha em seis casas e avisa: “roubaram minha bolsa, com as chaves”. A culpa não é dela, e a porta é **sua**. Você não discute de quem é a responsabilidade enquanto a fechadura continua a mesma. Troca hoje. Depois, pergunta: as chaves tinham **etiqueta** com o endereço?

```animacao
bolsa-com-as-chaves
```

## Três tipos

| Tipo | Exemplo | Primeira ação |
| --- | --- | --- |
| Ele **guarda** seus dados | sistema de boletos | saber o que estava lá |
| Ele **entra** no seu sistema | suporte remoto, integração | cortar o acesso, trocar as chaves |
| Ele **faz parte** do seu programa | biblioteca, imagem de contêiner | achar a versão, voltar a uma boa |

Muitos são os três ao mesmo tempo.

## A primeira hora

1. Leia o aviso e anote a hora: dali pode correr um **prazo legal**.
2. Procure em **quais** sistemas ele encosta.
3. **Troque** as chaves que ele conhece, e suspenda o acesso.
4. Procure uso estranho dessas chaves, **desde a data do incidente dele**.
5. Só então, escreva pedindo detalhes.

Não espere ele confirmar que você foi afetado. Trocar uma chave à toa custa meia hora.

## Onde ele encosta?

Quem tem uma lista responde em um minuto:

```text integracoes.csv
fornecedor,sistema,tipo,segredo,dono,dados
Boletos SA,portal,chave de API,BOLETOS_TOKEN,Eva,nome e CPF do responsável
Boletos SA,financeiro,acesso remoto,conta boletos-suporte,Leo,tudo no servidor
MapaFácil,portal,script na página,,Eva,nenhum
Nuvem Azul,backup,conta de serviço,sv-backup,Eva,cópia de tudo
Boletos SA,portal,webhook que recebemos,BOLETOS_ASSINATURA,Eva,situação do pagamento
```

```text saída
portal     chave de API           trocar: BOLETOS_TOKEN            falar com Eva
financeiro acesso remoto          trocar: conta boletos-suporte    falar com Leo
portal     webhook que recebemos  trocar: BOLETOS_ASSINATURA       falar com Eva
```

Três portas, e não uma. O **acesso remoto** ao financeiro é a pior, e quase ninguém se lembraria dele. Não tem a lista? Este é o melhor motivo para começá-la hoje.

## Quando o fornecedor é um pacote

Em vez de um e-mail, a notícia diz: “as versões 4.2.1 e 4.2.2 da biblioteca `calendario-facil` foram alteradas por invasores”. Onde você usa? O arquivo que **trava** as versões responde:

```py procura_pacote.py
import json
from pathlib import Path

NOME, RUINS = "calendario-facil", {"4.2.1", "4.2.2"}

for trava in sorted(Path("projetos").glob("*/package-lock.json")):
    achou = False
    for caminho, dados in json.loads(trava.read_text())["packages"].items():
        if caminho.split("node_modules/")[-1] == NOME:
            achou = True
            via = caminho.split("node_modules/")[1].rstrip("/")
            origem = "direto" if via == NOME else f"trazido por {via}"
            print(f"{trava.parent.name:<8} {dados['version']}  {'AFETADO' if dados['version'] in RUINS else 'ok':<8} {origem}")
    if not achou:
        print(f"{trava.parent.name:<8} não usa")
```

O resultado:

```text saída
boletim  4.2.1  AFETADO  trazido por graficos
painel   não usa
portal   4.1.9  ok       direto
```

O boletim nunca pediu essa biblioteca. Ela veio **de carona** em outra. É por isso que se procura no arquivo de travas, e não na lista do que você instalou.

Afetado? Trate como execução de código de estranhos **na máquina que instalou**: o computador de quem programa e a esteira de publicação. Troque os segredos que elas alcançam.

## Perguntas ao fornecedor

- [ ] Quando **começou**, e quando vocês souberam?
- [ ] Os **nossos** dados foram afetados? Quais, de quantas pessoas?
- [ ] As credenciais que trocamos com vocês estavam expostas?
- [ ] O que já foi feito, e o que falta?
- [ ] Há sinais técnicos que possamos procurar aqui?
- [ ] Quem é o contato, e quando vem a próxima atualização?

Peça por escrito. “Não temos indícios” não responde: pergunte se eles **têm registros** que mostrariam.

## De quem é o dever de avisar?

Se a escola decide sobre os dados, ela é a **controladora**, e a obrigação de comunicar a [ANPD](/conceitos/comunicar-a-anpd) e as famílias é **dela**, mesmo que a falha tenha sido do fornecedor. Avise as pessoas em seu próprio nome. Jogar a culpa no outro, no aviso, só confunde.

## Antes da próxima

| No contrato | Por quê |
| --- | --- |
| prazo para avisar, em **horas** | o seu relógio depende do dele |
| acesso só ao necessário, com segundo fator | limita o estrago |
| direito de ver relatórios de segurança | não depender de promessa |
| devolução e exclusão dos dados no fim | o que não existe não vaza |

E na técnica: uma chave **por fornecedor**, com permissão mínima, data de validade e registro de uso.

> [!nao] Religar rápido demais
>
> O fornecedor diz “resolvido”, e o financeiro pede a integração de volta hoje. Pergunte **como** foi resolvido e gere chaves novas antes. Religue com alguém olhando.

> [!atencao] Ensaie com o mais importante
>
> Escolha o fornecedor sem o qual vocês param. “Ele ficou fora por uma semana.” Como se trabalha? Essa conversa costuma render o melhor [exercício de mesa](/conceitos/exercicios-de-mesa).
