> [!definicao]
>
> Um **relatório em massa** lê muitas linhas e escreve um arquivo. O jeito comum carrega tudo na memória e funciona no teste. O jeito que aguenta **passa as linhas adiante**: lê um punhado, escreve, esquece, lê o próximo.

> [!analogia] O balde e a mangueira
>
> Para encher a piscina do vizinho, dá para juntar toda a água no seu quintal e depois carregar. O quintal alaga. Com uma **mangueira**, a água passa: nunca há mais que alguns litros na sua mão, seja a piscina pequena ou olímpica.

```animacao
balde-e-mangueira-aws
```

## Ler aos poucos

```py banco.py
def em_lotes(sql, valores, quantas=2000):
    """Um cursor no servidor: o banco entrega 2 mil linhas por vez, e a transação mantém a foto do começo."""
    con = pg8000.dbapi.connect(user=os.environ["BANCO_USUARIO"], password=os.environ["BANCO_SENHA"], host=os.environ["BANCO_HOST"],
                               port=int(os.environ.get("BANCO_PORTA", 5432)), database=os.environ["BANCO_NOME"])
    try:
        c = con.cursor()
        c.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
        c.execute("DECLARE linhas NO SCROLL CURSOR FOR " + sql, valores)
        while True:
            c.execute(f"FETCH {quantas} FROM linhas")
            lote = c.fetchall()
            if not lote:
                return
            yield from lote
    finally:
        con.close()
```

Um `SELECT` comum manda **todas** as linhas de uma vez, e o programa as guarda antes da primeira linha do seu código rodar. O cursor fica aberto no banco e entrega quando você pede.

`REPEATABLE READ` congela a foto. Sem ele, uma venda registrada durante a leitura apareceria no meio do relatório, e o total não bateria com as linhas.

## Escrever aos poucos

Um arquivo `.xlsx` é um ZIP com alguns textos dentro. A aba é um deles, e uma linha da planilha é uma linha de texto:

```py planilha.py
def celula(v):
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        return f"<c><v>{v}</v></c>"
    return f'<c t="inlineStr"><is><t xml:space="preserve">{escape(str(v))}</t></is></c>'

def escrever(destino, linhas):
    with zipfile.ZipFile(destino, "w", zipfile.ZIP_DEFLATED, compresslevel=3) as z:
        for nome, texto in PECAS.items():
            z.writestr(nome, '<?xml version="1.0" encoding="UTF-8"?>' + texto)
        with z.open("xl/worksheets/sheet1.xml", "w", force_zip64=True) as aba:
            aba.write(b'<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>')
            for n, linha in enumerate(linhas, 1):
                if n > LIMITE:
                    raise ValueError("passou do limite de linhas de uma aba: divida por mês ou entregue em CSV")
                aba.write(f"<row>{''.join(map(celula, linha))}</row>".encode())
            aba.write(b"</sheetData></worksheet>")
```

O `escape` cuida de um produto chamado `Manga & uva`: sem ele, o Excel abre com "arquivo corrompido".

Em um projeto comum, uma biblioteca com modo de escrita em fluxo faz isso e cuida de datas, cores e várias abas. O exemplo mostra o que ela faz por baixo.

## A diferença, medida

Cem mil vendas de um PostgreSQL de verdade, pelos dois jeitos:

```text saída
tudo na memória     40 MB a mais, 0,6 s
linha por linha      4 MB a mais, 0,6 s
linhas na planilha: 100.000 | arquivo: 1,6 MB | iguais: sim
```

Os arquivos são iguais. Com um milhão de linhas, o primeiro cresce perto de dez vezes, e o segundo fica onde está. Uma tarefa que passa da memória morre com `OutOfMemoryError: Container killed due to memory usage`, e a mensagem volta para a fila, para matar a próxima.

O Excel aceita **1.048.576** linhas por aba. O código recusa antes, com um motivo que a pessoa entende. Por isso o relatório sai em 12 arquivos.

## PDFs

Há dois caminhos:

| Caminho | Bom para | Custa |
|---|---|---|
| Biblioteca que desenha | recibo, etiqueta, boleto: sempre igual | pouco; milhares por minuto |
| Navegador sem tela imprimindo HTML | relatório bonito, com gráficos | perto de 1 GB de memória e segundos por página |

No segundo, abra o navegador **uma vez** por tarefa e use uma aba por documento. Abrir e fechar a cada PDF gasta mais tempo que o PDF. E nunca deixe o texto do cliente entrar como HTML: ele poderia fazer o seu navegador, dentro da sua rede, abrir outros endereços.

## Entregar

A planilha fica em um bucket fechado. A API confere se a ficha é **daquela empresa** e devolve um endereço que vale poucos minutos:

```py API, o botão de baixar
def baixar(ficha_id, empresa):
    ficha = fichas.get_item(Key={"trabalho": ficha_id}).get("Item")
    if not ficha or ficha["empresa"] != empresa:
        raise NaoEncontrado()          # a mesma resposta para "não existe" e "não é sua"
    return s3.generate_presigned_url("get_object", ExpiresIn=300, Params={
        "Bucket": SAIDA, "Key": ficha["arquivo"],
        "ResponseContentDisposition": 'attachment; filename="vendas.xlsx"',
    })
```

Mande por e-mail o endereço **da sua tela**, e não o do S3. O do S3 abre para qualquer um que receba a mensagem encaminhada.

O bucket apaga tudo em 30 dias. Relatório é cópia: refazer custa centavos, e uma planilha com dados de clientes esquecida por anos é um vazamento esperando a hora.

## Às 3 da manhã

| Sintoma | Primeiro lugar para olhar |
|---|---|
| Fila cresce, zero tarefas | eventos do serviço no ECS: imagem, sub-rede ou segredo |
| Tarefas nascem e morrem em segundos | log do contêiner: senha do banco trocada |
| Um relatório nunca termina | fila de erros; rode aquela ficha sozinha |
| Tudo lento | consultas na réplica: falta um índice por data |

Corrigido o defeito, devolva a fila de erros à principal com `aws sqs start-message-move-task`. As fichas continuam de onde pararam.

O próximo projeto é [a agenda com lembretes](/conceitos/agenda-na-aws-o-caso).

> [!atencao] Fórmula escondida na planilha
>
> Se um cliente cadastra o nome `=HYPERLINK(...)`, a célula pode virar uma fórmula ativa no computador de quem abre. No `.xlsx` deste código tudo entra como texto, e fica inerte. Em **CSV** não há esse aviso: ponha um apóstrofo na frente do que começa com `=`, `+`, `-` ou `@`.
