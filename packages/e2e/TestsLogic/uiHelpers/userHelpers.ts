export function convertLoginToName(address: string) {
    const name = address.split('@')[0];
    const formattedName = name.replace(/([a-zA-Z])(\d)/, '$1 $2');
    return formattedName.charAt(0).toUpperCase() + formattedName.slice(1);
  }; 
