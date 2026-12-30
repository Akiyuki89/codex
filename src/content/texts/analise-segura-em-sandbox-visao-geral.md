> [!definicao]
>
> Uma ***sandbox*** é um ambiente **isolado e descartável** em que se abre um arquivo suspeito para observar o que ele faz. Ao final sai um relatório, e o ambiente é jogado fora.

> [!analogia] A tinta testada na tábua
>
> Antes de pintar a sala, passa-se um pouco em uma tábua velha. Viu a cor seca, sentiu o cheiro, notou se descasca. Se der errado, a tábua vai para o lixo. Só que a tábua não é a parede: sol e umidade ficam de fora do teste.

```animacao
tinta-na-tabua
```

## Três perguntas antes de abrir

1. **Já é conhecido?** Calcule o resumo e pesquise por **ele**. Não é preciso enviar nada.
2. **É sigiloso?** Currículo, contrato e boletim não vão para serviço público.
3. **Preciso mesmo?** Se a decisão já é apagar e avisar, a análise pode ser dispensada.

```bash
sha256sum boleto.pdf
```

```text saída
0157b6904775d22ec66c5643c927ad92d604b4875ae6e243f4bd12fadcbb189e  boleto.pdf
```

Com esse número dá para consultar bases como o VirusTotal sem mostrar o conteúdo a ninguém.

## O cuidado com serviços públicos

Nas versões gratuitas de muitos serviços, o arquivo enviado fica **visível para outros clientes**. Já houve vazamento assim: a empresa manda um contrato para “ver se tem vírus”, e o contrato vira público. Outro efeito: um invasor atento procura o próprio arquivo ali e descobre que foi notado.

- [ ] Primeiro o resumo.
- [ ] Documento com dado pessoal só em ambiente próprio ou contratado como privado.
- [ ] Leia o que o serviço faz com o envio.

## O que ela registra

| Área | Exemplo |
| --- | --- |
| processos | quem chamou quem |
| arquivos | criados, alterados, apagados |
| Registro | chaves de inicialização |
| rede | nomes e endereços procurados |
| tela | imagens do que apareceu |

O relatório costuma vir em JSON, longo. Um filtro separa o que decide:

```json relatorio.json
{
  "arquivo": "boleto.pdf.exe",
  "duracao_s": 120,
  "processos": [["boleto.pdf.exe", "cmd.exe"], ["cmd.exe", "schtasks.exe"]],
  "arquivos_criados": ["C:\\Users\\teste\\AppData\\Roaming\\upd\\upd.exe", "C:\\Users\\teste\\AppData\\Local\\Temp\\a.tmp"],
  "arquivos_lidos": ["C:\\Users\\teste\\AppData\\Local\\Navegador\\Login Data"],
  "dns": ["atualiza-boleto.example", "relogio.example"],
  "janelas": []
}
```

```py resume.py
import json

r = json.load(open("relatorio.json"))
CONHECIDOS = {"relogio.example"}
achados = []
if r["arquivo"].count(".") > 1:
    achados.append("extensão dupla: finge ser documento")
if any(f == "schtasks.exe" for _, f in r["processos"]):
    achados.append("cria tarefa: quer voltar depois de reiniciar")
if any("Login Data" in a for a in r["arquivos_lidos"]):
    achados.append("lê as senhas do navegador: tratar como roubo de credencial")
if not r["janelas"]:
    achados.append("não mostrou janela nenhuma: um boleto mostraria")
print(*(f"- {a}" for a in achados), sep="\n")
print("\nprocurar na escola:")
print("  domínio:", *[d for d in r["dns"] if d not in CONHECIDOS])
print("  arquivo:", *[a for a in r["arquivos_criados"] if a.endswith(".exe")])
```

O resultado:

```text saída
- extensão dupla: finge ser documento
- cria tarefa: quer voltar depois de reiniciar
- lê as senhas do navegador: tratar como roubo de credencial
- não mostrou janela nenhuma: um boleto mostraria

procurar na escola:
  domínio: atualiza-boleto.example
  arquivo: C:\Users\teste\AppData\Roaming\upd\upd.exe
```

A segunda metade é o motivo de fazer a análise. Com o domínio e o caminho, a busca em todas as máquinas leva minutos e responde: **mais alguém abriu?**

## O que ela não vê

Programas percebem que estão sendo observados. Alguns conferem se a máquina tem pouco uso, se alguém mexe o mouse, em que país está o relógio, e **não fazem nada**. Outros esperam dez minutos, e a observação dura dois.

Então leia os resultados assim:

| Relatório diz | Quer dizer |
| --- | --- |
| fez coisas ruins | é ruim |
| não fez nada | **não sei** |

Nunca escreva “limpo”. Escreva “não apresentou atividade em 2 minutos, neste ambiente”.

## Onde

- **Contratada junto com o e-mail ou EDR.** Abre anexos antes de entregar. É o que mais ajuda uma escola.
- **Serviço na internet**, com as ressalvas acima.
- **Própria**, com CAPE ou similar. Dá trabalho, e só vale para quem analisa sempre.
- **Windows Sandbox**, embutido nas edições Pro. Prático para abrir um documento duvidoso, sem relatório. **Desligue a rede dela** antes.

Montar o próprio ambiente está em [um laboratório que não vaza](/conceitos/um-laboratorio-que-nao-vaza). A regra que não se negocia: nunca abrir amostra na máquina de trabalho.

- [ ] Resumo pesquisado.
- [ ] Decisão de sigilo tomada.
- [ ] Relatório virou busca nas outras máquinas.
- [ ] Conclusão escrita com o limite do teste.

> [!nao] Relatório inventado
>
> O JSON foi escrito para a página, no estilo dos reais. Nenhum arquivo suspeito foi aberto, e nenhum serviço de fora foi consultado.

> [!atencao] Combine o caminho
>
> Dê à equipe um endereço só para mandar o que parece estranho. Quem recebe pesquisa, analisa e **responde**. Sem resposta, param de mandar.

## Fontes

- [Microsoft: Windows Sandbox](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/)
- [ATT&CK T1497: percepção de ambiente virtual](https://attack.mitre.org/techniques/T1497/)
- [CAPE Sandbox](https://capev2.readthedocs.io/)
