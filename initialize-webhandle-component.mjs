import createInitializeWebhandleComponent from "@webhandle/initialize-webhandle-component/create-initialize-webhandle-component.mjs"
import ComponentManager from "@webhandle/initialize-webhandle-component/component-manager.mjs"
import path from "node:path"
import MongoDataService from "@dankolz/mongodb-data-service"
import EventEmitter from "node:events"
import Dreck from "dreck"
import dreckSetup from "dreck/initialize-webhandle-component.mjs"
import setupImageInput from "@webhandle/image-input/initialize-webhandle-component.mjs"
import siteEditorBridgeSetup from "@webhandle/site-editor-bridge/initialize-webhandle-component.mjs"
import createRequireGroupMembership from "@webhandle/users-data/middleware/create-require-group-membership.mjs"
import setupCKEditor from "@webhandle/ckeditor-4/initialize-webhandle-component.mjs";
import createValuedCheckboxInjector from "dreck/binders/create-valued-checkbox-injector.mjs"




const initializeWebhandleComponent = createInitializeWebhandleComponent()

initializeWebhandleComponent.componentName = '@dankolz/news-flash'
initializeWebhandleComponent.componentDir = import.meta.dirname
initializeWebhandleComponent.defaultConfig = {
	"publicFilesPrefix": '/' + initializeWebhandleComponent.componentName + "/files"
	, "storyDreckPrefix": "/admin/@dankolz/news-flash/story"
	, "typesDreckPrefix": "/admin/@dankolz/news-flash/story-type"
	, authorization: createRequireGroupMembership("administrators")
	, "storyLocals": {
		"pretemplate": "app_pre"
		, "posttemplate": "app_post"
		, "fieldsTemplate": "@dankolz/news-flash/story/fields"
		, "fieldHeaderCellsTemplate": '@dankolz/news-flash/story/properties-list-header'
		, "fieldDataCellsTemplate": '@dankolz/news-flash/story/properties-list-row'
	}
	, "typesLocals": {
		"pretemplate": "app_pre"
		, "posttemplate": "app_post"
		, "fieldsTemplate": "@dankolz/news-flash/story-type/fields"
		, "fieldHeaderCellsTemplate": "@dankolz/news-flash/story-type/properties-list-header"
		, "fieldDataCellsTemplate": "@dankolz/news-flash/story-type/properties-list-row"
	}
}
initializeWebhandleComponent.staticFilePath = 'public'
initializeWebhandleComponent.templatePath = 'views'


initializeWebhandleComponent.setup = async function (webhandle, config) {
	let manager = new ComponentManager()
	manager.config = config

	let siteEditorBridgeSetupManager = await siteEditorBridgeSetup(webhandle)
	let dreckManager = await dreckSetup(webhandle)
	let managerImageInput = await setupImageInput(webhandle)
	let ckManager = await setupCKEditor(webhandle)

	let mongoDb = webhandle.primaryDatabase
	
	// Setup types
	let collectionTypes = mongoDb.db.collection('newsflashtypes')
	let eventsTypes = new EventEmitter()

	let newsflashDataServiceTypes = new MongoDataService({
		collections: {
			default: collectionTypes
		}
		, notification: eventsTypes
	})
	newsflashDataServiceTypes.fetchTypes = async function(query = {}) {
		let types = await newsflashDataServiceTypes.fetch({})	
		newsflashDataServiceTypes.sort(types)
		return types
	}
	newsflashDataServiceTypes.sort = function(types) {
		types.sort((one, two) => {
			return one.title.toLowerCase().localeCompare(two.title.toLowerCase())
		})
	}

	manager.services.newsflashTypes = newsflashDataServiceTypes
	let dreckTypes = new Dreck({
		locals: config.typesLocals 
		, dataService: newsflashDataServiceTypes
		, useSortOrder: false
	})
	dreckTypes.sort = function(req, res, focus) {
		if (Array.isArray(focus)) {
			newsflashDataServiceTypes.sort(focus)
		}
		return focus
	}
	

	let routerTypes = webhandle.createRouter()
	routerTypes.use((req, res, next) => {
		config.authorization(req, res, next)
	})
	dreckTypes.addToRouter(routerTypes)
	webhandle.routers.primary.use(config.typesDreckPrefix, routerTypes)
	manager.drecks.newsflashTypes = dreckTypes
	
	// Setup story
	let collection = mongoDb.db.collection('newsflashstory')
	let events = new EventEmitter()

	let newsflashDataService = new MongoDataService({
		collections: {
			default: collection
		}
		, notification: events
	})
	
	newsflashDataService.sort = function(stories) {
		stories.sort((one, two) => {
			if(!one.pubDate) {
				return -1
			}
			if(!two.pubDate) {
				return 1
			}
			return one.pubDate.localeCompare(two.pubDate) * -1
		})

		return stories
	}
	
	newsflashDataService.fetchPublicStories = async function(query) {
		let types = await newsflashDataServiceTypes.fetchTypes()
		let typesById = types.reduce((acc, type) => {
			acc[type.id] = type
			return acc
		}, {})
		query = Object.assign(
			{
				pubStatus: 'published'
			}
			, query
		)
		let data = await this.fetch(query)
		data.filter(story => !!story.pubDate)
		newsflashDataService.sort(data)
		data.forEach(story => {
			story.newsTypes = []
			for(let id of story.newsType) {
				story.newsTypes.push(typesById[id])
			}
		})
		return data
	}

	manager.services.newsflashStory = newsflashDataService

	let dreck = new Dreck({
		locals: config.storyLocals 
		, dataService: newsflashDataService
		, useSortOrder: false
	})

	dreck.formInformation.push(async (focus, req, res) => {
		let types = await newsflashDataServiceTypes.fetchTypes()
		res.locals.newsTypes = types
	})
	dreck.sort = function(req, res, focus) {
		if (Array.isArray(focus)) {
			newsflashDataService.sort(focus)
		}
		return focus
	}
	
	let inject = createValuedCheckboxInjector('newsType')
	dreck.injectors.push((req, focus, next) => {
		inject(req, focus, next)	
	})	

	let router = webhandle.createRouter()
	router.use((req, res, next) => {
		config.authorization(req, res, next)
	})
	dreck.addToRouter(router)
	webhandle.routers.primary.use(config.storyDreckPrefix, router)
	manager.drecks.newsflashStory = dreck
	
	
	
	
	
	



	manager.addExternalResources = (externalResourceManager, options) => {
	}

	webhandle.addTemplate(initializeWebhandleComponent.componentName + '/addExternalResources', (data) => {
		let externalResourceManager = initializeWebhandleComponent.getExternalResourceManager(data)
		manager.addExternalResources(externalResourceManager)
	})

	webhandle.addTemplateDir(
		path.join(initializeWebhandleComponent.componentDir, initializeWebhandleComponent.templatePath)
		, {
			immutable: !webhandle.development
		}
	)
	
	webhandle.pageServer.preRun.push((req, res, next) => {
		let storyQueries = res.locals.page?.['@dankolz/news-flash']?.storyQueries
		let typesQueries = res.locals.page?.['@dankolz/news-flash']?.typesQueries
		if(storyQueries || typesQueries) {
			async function loadData() {
				let newsflashData = {
					storyQueryResults: {}
					, typesQueryResults: {}
				}
				res.locals['@dankolz/news-flash'] = newsflashData

				if(storyQueries) {
					for(let key of Object.keys(storyQueries)) {
						let query = storyQueries[key]
						let data = await newsflashDataService.fetchPublicStories(query)
						newsflashData.storyQueryResults[key] = data
					}
				}
				if(typesQueries) {
					for(let key of Object.keys(typesQueries)) {
						let query = typesQueries[key]
						let data = await newsflashDataServiceTypes.fetchTypes(query)
						newsflashData.typesQueryResults[key] = data
					}
				}
				next()
			}
			loadData()
		}
		else {
			next()
		}
	})

	return manager
}

export default initializeWebhandleComponent
