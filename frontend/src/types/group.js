/**
 * @typedef {Object} GroupResponse
 * @property {number} id 
 * @property {string} name 
 * @property {string} description
 * @property {string} currency
 * @property {number} integrantCount
 * @property {number} totalExpenses
 * @property {string} startDate     // ISO 8601 format
 * @property {string | null} endDate       // ISO 8601 format or null if ongoing
 */

/**
 * @typedef {Object} GroupPageResponse
 * @property {GroupResponse[]} content
 * @property {number} page          // Zero-based
 * @property {number} size          // Maximum groups per page
 * @property {number} totalElements
 * @property {number} totalPages
 */

/**
 * @typedef {Object} CreateGroupRequest
 * @property {string} name
 * @property {string} description
 * @property {string} currency
 * @property {string} startDate     // ISO 8601 format
 */

/**
 * @typedef {Object} UpdateGroupRequest
 * @property {string} name
 * @property {string} description
 * @property {string} currency
 */
