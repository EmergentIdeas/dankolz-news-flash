# @dankolz/news-flash

GUI to manage news stories

## Install

```bash
npm install git+ssh://git@repo.emergentideas.com/news-flash
```

## Usage
```js
import newsflashSetup from "@dankolz/news-flash/initialize-webhandle-component.mjs"
let newsfalshManager = await newsflashSetup(webhandle)
```


## Configuration

You can add the following structure to your configuration file:

```json
{
	"@dankolz/news-flash": {
		"publicFilesPrefix": "/@dankolz/news-flash/files"
		, "storyDreckPrefix": "/admin/@dankolz/news-flash/story"
		, "typesDreckPrefix": "/admin/@dankolz/news-flash/story-type"
		, "storyLocals": {
			"pretemplate": "start",
			"posttemplate": "end",
			"sortableTileContentTemplate": "@dankolz/news-flash/story/tile",
			"fieldsTemplate": "@dankolz/news-flash/story/fields"
			, "fieldHeaderCellsTemplate": "@dankolz/news-flash/story/properties-list-header"
			, "fieldDataCellsTemplate": "@dankolz/news-flash/story/properties-list-row"
		}
		, "typesLocals": {
			"pretemplate": "start"
			, "posttemplate": "end"
			, "fieldsTemplate": "@dankolz/news-flash/story-type/fields"
			, "fieldHeaderCellsTemplate": "@dankolz/news-flash/story-type/properties-list-header"
			, "fieldDataCellsTemplate": "@dankolz/news-flash/story-type/properties-list-row"
		}
	}
}
```

However, authorization works a little bit differently. By default, only users from the
"administrators" group are allowed to access the interface. This can be change like:

```js
	newsflashManager.config.authorization = (req, res, next) => {
		next()
	}
```

The above code would allow anybody to access the screens.

## Exposed Information

The configuration that was used to set up the component
```js
newsflashManager.config
```

The middleware function which authorizes users to the screens
```js
newsflashManager.config.authorization
```

Instances of the Dreck class which orchestrates CRUD user interface operations.
```js
newsflashManager.drecks.newsflashStory
```

The data serivce is 
```js
newsflashManager.services.newsflashStory
newsflashManager.services.newsflashTypes

newsflashManager.services.newsflashStory.fetchPublicStories({/* query */})
```

The plugin offers a way to load news stories on for a page by listing queries in the pages metadata like:

```json
{
	"@dankolz/news-flash": {
		"storyQueries": {
			"all": {}
		}
		, "typesQueries": {
			"all": {}
		}
	}
}
```

This adds information to `res.locals['@dankolz/news-flash'] like:

```json
{
	"stroyQueryResults": {
		"all": [
			{
				"_id": "69e68955f57ea0ebceab1b0f",
				"title": "asdfasdf",
				"slug": "asdfasf",
				"shortTitle": "",
				"pubDate": "2026-04-16",
				"pubStatus": "published",
				"highlighted": "no",
				"thumbnail": "",
				"pageImg": "",
				"socialImg": "",
				"shortSummary": "",
				"socialMediaSummary": "",
				"desc": "",
				"fullText": "
\r\n\tasdf\r\n

\r\n",
				"id": "dEOKVOIC-ADMH5PRMMeWuHmOF6xkJgZsKbSBOAN3NI0",
				"newsType": [
					"ieFUPuEIq0ihiGG0Ux4JvypdWJyl0iwm9wDEsEkDBJA",
					"3x1ijEPkgJadSnJ1MwJCoTZOCbC7R2FU6RDISLIKiPQ"
				],
				"newsTypes": [
					{
						"_id": "69e69b6e87f3f66d8f143c8e",
						"title": "Hello",
						"slug": "hello",
						"id": "ieFUPuEIq0ihiGG0Ux4JvypdWJyl0iwm9wDEsEkDBJA"
					},
					{
						"_id": "69e6897af57ea0ebceab1b10",
						"title": "This is the Title",
						"slug": "this-is-the-slug",
						"id": "3x1ijEPkgJadSnJ1MwJCoTZOCbC7R2FU6RDISLIKiPQ"
					}
				]
			}
		]
	}
	, "typesQueryResults": {
		"all": [
			{
				"_id": "69e69b6e87f3f66d8f143c8e",
				"title": "Hello",
				"slug": "hello",
				"id": "ieFUPuEIq0ihiGG0Ux4JvypdWJyl0iwm9wDEsEkDBJA"
			},
			{
				"_id": "69e69b7687f3f66d8f143c8f",
				"title": "there",
				"slug": "there",
				"id": "NZHACkEZTHWG-6Dds_BUBocyyejon-fXmQLtfjsAvWk"
			},
			{
				"_id": "69e6897af57ea0ebceab1b10",
				"title": "This is the Title",
				"slug": "this-is-the-slug",
				"id": "3x1ijEPkgJadSnJ1MwJCoTZOCbC7R2FU6RDISLIKiPQ"
			}
		]
	}
}
```