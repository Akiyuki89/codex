> [!definicao]
>
> **Guardar com segurança** no celular é decidir **se** o dado precisa ficar ali. Se precisar, é cifrá-lo com uma chave que mora no **cofre do aparelho**: o *Keystore*, no Android, ou o *Keychain*, no iPhone.

> [!analogia] A mochila que fica no ônibus
>
> Uma hora, alguém esquece a mochila. A pergunta útil não é *se*, é *o que tinha dentro*. Um caderno, um lanche, tudo bem. A chave de casa **com o endereço** na etiqueta muda a noite da família.

```animacao
mochila-no-onibus
```

## Primeiro: precisa ficar?

| Dado | Fica? | Como |
| --- | --- | --- |
| tema, idioma | sim | preferências comuns |
| horário das aulas | sim | arquivo do app |
| token de renovação | sim | cifrado, chave no cofre |
| nota e falta | por pouco tempo | cifrado, apagado ao sair |
| laudo, documento | **não** | busca, mostra e esquece |
| senha | **nunca** | |

Tudo o que não ficou não precisa de proteção, não aparece em backup e não entra em comunicado de incidente.

## O que o aparelho já faz

O armazenamento dos celulares atuais já é cifrado, e cada aplicativo tem a sua pasta, que os outros não leem. Isso cobre o aparelho **desligado** e perdido, com bloqueio de tela.

Não cobre: o aparelho desbloqueado na mão de outra pessoa, um aparelho com o sistema modificado, uma cópia de segurança, nem o seu próprio app contando demais.

## O cofre

A ideia é a mesma nos dois sistemas. A **chave** nasce dentro de uma área protegida e não sai. O app pede: “cifre isto”, “abra isto”. Se alguém copiar o arquivo, leva um texto sem a chave.

**Android.** A classe `EncryptedSharedPreferences` foi muito usada e está **obsoleta**. O caminho atual é criar a chave no Keystore e cifrar com ela, direto ou com a biblioteca Tink, guardando o resultado no DataStore. A trilha de Kotlin tem o [código](/conceitos/android-keystore).

**iPhone.** O Keychain guarda o próprio valor. Escolha a acessibilidade mais fechada que servir, como `WhenUnlockedThisDeviceOnly`, que não vai para outro aparelho.

Para o que é mais sensível, exija a **digital ou o rosto** na hora de usar a chave. Amarre à chave, no cofre. Um `if (digitalOk)` no código é só uma porta desenhada na parede.

## Os seis vazamentos

Os dados bem guardados costumam escapar por outro lado:

1. **Registro do sistema.** Um `Log.d(token)` esquecido.
2. **Backup.** O arquivo vai para a nuvem da pessoa. Defina o que entra.
3. **Foto da tela.** Ao trocar de app, o sistema guarda uma miniatura, com a nota aparecendo. No Android, `FLAG_SECURE` evita.
4. **Teclado e área de transferência.** Campos sensíveis pedem o tipo certo, sem sugestão.
5. **Cache** de imagens e de respostas da API.
6. **Notificação** na tela bloqueada. “Nova nota disponível” basta.

## Conferir

Depois de usar o app de teste, extraia a pasta dele, **no seu aparelho de teste**, e procure o que não devia estar ali. Aqui, uma pasta inventada:

```bash
grep -rEl 'eyJ[A-Za-z0-9_-]+\.' pasta | sort
grep -rEl '"nota"|"laudo"|"cpf"' pasta | sort
```

```text saída
pasta/files/depuracao.log
pasta/prefs/app.xml
pasta/cache/resposta-12.json
```

O token aparece em dois lugares: nas preferências, em texto puro, e em um registro de depuração. A nota está no cache da rede. O `cofre.bin` não apareceu, como deveria: está cifrado.

Repita a busca **depois de sair** da conta. Nada pode sobrar.

## Sair, de verdade

**O botão Sair**

```fluxo
Avisar o servidor, que cancela o token
Apagar a chave no cofre
Apagar banco, preferências e cache
Voltar à tela inicial
```

Apagar a **chave** é o atalho elegante: tudo o que ela cifrava vira ruído, mesmo que um arquivo sobre.

E se o celular foi roubado? A pessoa entra pelo site e encerra aquele aparelho. O servidor precisa oferecer essa tela.

## Conferência

- [ ] Tabela “precisa ficar?” preenchida, com dono.
- [ ] Chaves criadas no cofre, nunca escritas no código.
- [ ] Backup com lista do que entra.
- [ ] Registro sem dado pessoal na versão publicada.
- [ ] Busca automática na pasta depois do teste de tela.
- [ ] Encerrar um aparelho à distância funciona.

> [!nao] Uma pasta de papel
>
> A estrutura foi criada no computador para mostrar a busca. Nenhum celular foi usado, e o token é falso.

> [!atencao] O teste do empréstimo
>
> Desbloqueie o seu celular de teste e entregue a um colega por dois minutos. O que ele consegue ver sem digitar senha nenhuma é a sua resposta.

## Fontes

- [Android: boas práticas de segurança](https://developer.android.com/privacy-and-security/security-best-practices)
- [Android: `EncryptedSharedPreferences`, obsoleta](https://developer.android.com/reference/androidx/security/crypto/EncryptedSharedPreferences)
- [Apple: serviços do Keychain](https://developer.apple.com/documentation/security/keychain-services)
