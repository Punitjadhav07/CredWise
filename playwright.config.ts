import { defineConfig } from '@playwright/test'

export default defineConfig({
	webServer: {
		command: 'node -e "console.log(\'Use existing dev server on port 3004\')"',
		url: 'http://localhost:3004',
		reuseExistingServer: true
	},
	testDir: 'tests',
	reporter: [['list']]
})
