/**
 * JSON Helper utilities for JsonFormEditor
 */

/**
 * Get value at a specific path in an object
 * @param obj - The object to traverse
 * @param path - Array of keys representing the path
 * @returns The value at the path or undefined
 */
export function getValueAtPath(obj: any, path: string[]): any {
  return path.reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : undefined;
  }, obj);
}

/**
 * Set value at a specific path in an object
 * @param obj - The object to modify
 * @param path - Array of keys representing the path
 * @param value - The value to set
 */
export function setValueAtPath(obj: any, path: string[], value: any): void {
  const lastKey = path[path.length - 1];
  const parentPath = path.slice(0, -1);
  
  const parent = parentPath.reduce((current, key) => {
    if (!current[key]) {
      current[key] = {};
    }
    return current[key];
  }, obj);
  
  parent[lastKey] = value;
}

/**
 * Remove value at a specific path in an object
 * @param obj - The object to modify
 * @param path - Array of keys representing the path
 */
export function removeValueAtPath(obj: any, path: string[]): void {
  const lastKey = path[path.length - 1];
  const parentPath = path.slice(0, -1);
  
  const parent = parentPath.reduce((current, key) => {
    return current && current[key];
  }, obj);
  
  if (parent && typeof parent === 'object') {
    if (Array.isArray(parent)) {
      parent.splice(parseInt(lastKey), 1);
    } else {
      delete parent[lastKey];
    }
  }
}

/**
 * Clone a field with a unique name
 * @param obj - The object containing the field
 * @param key - The key to clone
 * @returns Object with newKey and cloned value
 */
export function cloneFieldWithUniqueName(obj: any, key: string): { newKey: string; value: any } {
  const value = deepClone(obj[key]);
  let newKey = `${key}_copy`;
  let counter = 1;
  
  // Find unique key name
  while (obj.hasOwnProperty(newKey)) {
    newKey = `${key}_copy_${counter}`;
    counter++;
  }
  
  return { newKey, value };
}

/**
 * Deep clone an object
 * @param obj - The object to clone
 * @returns Cloned object
 */
export function deepClone(obj: any): any {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof Object) {
    const clonedObj: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
}

/**
 * Detect the type of a value
 * @param value - The value to check
 * @returns The type: 'string', 'number', 'boolean', 'null', 'array', 'object'
 */
export function detectType(value: any): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return 'object';
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') return 'number';
  return 'string';
}

/**
 * Get default value for a type
 * @param type - The type
 * @returns Default value for the type
 */
export function getDefaultValue(type: string): any {
  switch (type) {
    case 'string': return '';
    case 'number': return 0;
    case 'boolean': return false;
    case 'null': return null;
    case 'array': return [];
    case 'object': return {};
    default: return '';
  }
}

/**
 * Format bytes to human readable size
 * @param bytes - Number of bytes
 * @returns Formatted size
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Validate JSON string
 * @param jsonString - JSON string to validate
 * @returns Object with isValid and error properties
 */
export function validateJson(jsonString: string): { isValid: boolean; error: string | null } {
  try {
    JSON.parse(jsonString);
    return { isValid: true, error: null };
  } catch (error) {
    return { isValid: false, error: (error as Error).message };
  }
}

/**
 * Count total fields in a JSON object
 * @param obj - The object to count
 * @returns Total number of fields
 */
export function countFields(obj: any): number {
  let count = 0;
  
  function traverse(current: any): void {
    if (current === null || typeof current !== 'object') {
      return;
    }
    
    if (Array.isArray(current)) {
      current.forEach(item => traverse(item));
    } else {
      Object.keys(current).forEach(key => {
        count++;
        traverse(current[key]);
      });
    }
  }
  
  traverse(obj);
  return count;
}

/**
 * Search for a key in a JSON object
 * @param obj - The object to search
 * @param searchTerm - The term to search for
 * @returns Array of paths where the key was found
 */
export function searchKeys(obj: any, searchTerm: string): string[][] {
  const results: string[][] = [];
  const term = searchTerm.toLowerCase();
  
  function traverse(current: any, path: string[] = []): void {
    if (current === null || typeof current !== 'object') {
      return;
    }
    
    if (Array.isArray(current)) {
      current.forEach((item, index) => {
        traverse(item, [...path, index.toString()]);
      });
    } else {
      Object.keys(current).forEach(key => {
        if (key.toLowerCase().includes(term)) {
          results.push([...path, key]);
        }
        traverse(current[key], [...path, key]);
      });
    }
  }
  
  traverse(obj);
  return results;
}