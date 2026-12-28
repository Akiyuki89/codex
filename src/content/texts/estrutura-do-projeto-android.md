> [!definicao]
>
> Um projeto Android é uma pasta com um ou mais **módulos**. Módulo é uma parte que se monta sozinha. O principal se chama **`app`**. Dentro dele há três coisas: o **código**, os **recursos** (textos, imagens, cores) e o **manifesto**, um arquivo que apresenta o aplicativo ao sistema.

> [!analogia] A caixa de costura
>
> Abra uma caixa de costura arrumada: linhas numa divisória, botões em outra, agulhas na almofada, e na tampa uma **etiqueta** dizendo de quem é. Você não procura agulha no meio dos botões. As pastas do projeto são essas divisórias, e o manifesto é a etiqueta da tampa.

```animacao
caixa-de-costura-kt
```

## O mapa

```arvore
Passeador/
├── gradle/
│   └── libs.versions.toml  # a lista de bibliotecas e versões
├── settings.gradle.kts  # quais módulos existem
├── build.gradle.kts  # plugins usados no projeto
└── app/
    ├── build.gradle.kts  # versões do Android e bibliotecas do app
    └── src/
        ├── main/
        │   ├── AndroidManifest.xml  # a apresentação do aplicativo
        │   ├── kotlin/  # o seu código
        │   └── res/  # textos, imagens, cores
        ├── test/  # testes que rodam no computador
        └── androidTest/  # testes que rodam num aparelho
```

O modelo do Android Studio cria `src/main/java` mesmo para Kotlin. Os dois nomes funcionam.

> [!atencao] A lista da esquerda não é a pasta
>
> O painel **Project** abre no modo **Android**, que reagrupa os arquivos e esconde a maioria das pastas. Para ver o disco como ele é, troque para o modo **Project**, no menu do topo do painel.

## O que você abre todo dia

| Lugar | O que muda ali |
| --- | --- |
| `src/main/kotlin` | Telas e regras |
| `res/values/strings.xml` | Os textos que a pessoa lê |
| `app/build.gradle.kts` | Bibliotecas e versões |
| `AndroidManifest.xml` | Permissões e portas de entrada |

A pasta `build/` é o resultado da montagem. Pode apagar sem medo, e ela não vai para o Git.

## Do arquivo ao código: a classe R

Você escreve um texto no arquivo de recursos:

```xml res/values/strings.xml
<resources>
    <string name="app_name">Passeador</string>
    <string name="passear">Walk</string>
</resources>
```

A montagem lê todos os recursos e gera uma classe chamada **`R`**, com um número para cada um. No código, você usa o nome:

```kotlin Nome.kt
import android.content.Context
import br.com.passeador.R

fun nomeDoAplicativo(contexto: Context): String =
    contexto.getString(R.string.app_name)
```

```text
Passeador
```

Errou o nome? O compilador reclama na hora, e não a pessoa com o celular na mão:

```kotlin Erro.kt
import android.content.Context
import br.com.passeador.R

fun titulo(contexto: Context) = contexto.getString(R.string.ap_name)
```

```text
Erro.kt:4:61: error: unresolved reference 'ap_name'.
fun titulo(contexto: Context) = contexto.getString(R.string.ap_name)
                                                            ^^^^^^^
```

Quem pediu o texto não disse o idioma. O Android escolhe o arquivo certo: veja [recursos, telas e idiomas](/conceitos/recursos-telas-e-idiomas-em-kotlin).

`Context` é o seu crachá dentro do sistema: por ele se chega aos recursos, aos arquivos e aos serviços do aparelho. Uma Activity **é** um `Context`.

## O manifesto

```xml AndroidManifest.xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:label="@string/app_name"
        android:theme="@style/Tema.Passeador">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

- Toda Activity precisa estar aqui. Sem isso, abrir a tela derruba o aplicativo.
- **`MAIN` e `LAUNCHER`** dizem qual delas ganha um ícone na tela do celular.
- **`exported="true"`** permite que outros programas a abram. O ícone precisa disso. Nas outras telas, deixe `false`.

O manifesto que vai para o aparelho é maior: a montagem **junta** o seu com o de cada biblioteca. Para ver o resultado, abra o arquivo no Android Studio e clique na aba **Merged Manifest**.

## Como tudo vira um arquivo

**Do projeto ao celular**

```fluxo
Compilar o Kotlin
Converter para DEX, o formato do Android
Compilar os recursos e gerar a classe R
Juntar os manifestos
Empacotar e assinar
```

Sai um **APK**, o pacote que se instala, ou um **AAB**, o pacote que se manda para a loja, e que ela divide para cada aparelho.

> [!nao] Guardar tudo na MainActivity
>
> O projeto começa com um arquivo só, e é tentador continuar nele. Crie pastas por assunto cedo: `agenda/`, `cao/`, `mapa/`. Mais tarde, elas viram [módulos](/conceitos/modulos-por-funcionalidade-em-kotlin) quase sem dor.
