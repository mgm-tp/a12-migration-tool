// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { pageMigrationTool } from "@com.mgmtp.a12.migrationtool/migrationtool-test-page-migration-tool/lib/api.js";

const model = {
	header: {
		id: "web-based-test-model",
		modelType: "page",
		modelVersion: "30.0.0",
		locales: [],
		labels: [],
		modelReferences: [],
		annotations: []
	},
	content: {
		numberField: 42
	}
};

document.querySelector("#app").innerHTML = `
  <pre><code id="un-migrate-model">
${JSON.stringify(model, null, 2)}
</code>
  </pre>
  	  <pre><code id="migrated-model">
${JSON.stringify(pageMigrationTool.migrate([model]), null, 2)}
</code>
  </pre>
`;
