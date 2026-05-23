(function (Scratch) {
    'use strict';

    // A stylish global planet grid icon for the extension blocks
    const globeIcon = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ffffff'><path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.53c-.26-.81-1-1.4-1.9-1.4h-1v-3c0-.55-.45-1-1-1h-6v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.4z'/></svg>";

    class Globe_Mod_Extension {
        constructor() {
            // Internal tracking defaults
            this.globeRadius = 100;
            this.cameraFov = 300;
        }

        getInfo() {
            return {
                id: 'globemodextension',
                name: 'Globe Mod',
                color1: '#008080', // Teal/Ocean Blue theme
                color2: '#005a5a',
                blockIconURI: globeIcon,
                menuIconURI: globeIcon,
                blocks: [
                    {
                        opcode: 'setGlobeRadius',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'set globe size radius: [RADIUS]',
                        arguments: {
                            RADIUS: { type: Scratch.BlockType.NUMBER, defaultValue: 100 }
                        }
                    },
                    {
                        opcode: 'projectToGlobe',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'project sprite onto globe Latitude: [LAT] Longitude: [LON]',
                        arguments: {
                            LAT: { type: Scratch.BlockType.NUMBER, defaultValue: 0 },
                            LON: { type: Scratch.BlockType.NUMBER, defaultValue: 0 }
                        }
                    },
                    {
                        opcode: 'isBehindGlobe',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'is sprite on back side of globe?',
                    },
                    {
                        opcode: 'getDistanceOnGlobe',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'distance on globe from Lat1: [LAT1] Lon1: [LON1] to Lat2: [LAT2] Lon2: [LON2]',
                        arguments: {
                            LAT1: { type: Scratch.BlockType.NUMBER, defaultValue: 0 },
                            LON1: { type: Scratch.BlockType.NUMBER, defaultValue: 0 },
                            LAT2: { type: Scratch.BlockType.NUMBER, defaultValue: 30 },
                            LON2: { type: Scratch.BlockType.NUMBER, defaultValue: 45 }
                        }
                    }
                ]
            };
        }

        setGlobeRadius(args) {
            this.globeRadius = Math.max(1, Number(args.RADIUS));
        }

        projectToGlobe(args, util) {
            const target = util.target;
            if (!target) return;

            // Convert degrees to radians
            const lat = Number(args.LAT) * Math.PI / 180;
            const lon = Number(args.LON) * Math.PI / 180;

            // Compute true 3D spherical positions
            const x3d = this.globeRadius * Math.cos(lat) * Math.sin(lon);
            const y3d = this.globeRadius * Math.sin(lat);
            const z3d = this.globeRadius * Math.cos(lat) * Math.cos(lon);

            // Store the true depth internally for depth sorting operations
            target._globe_z = z3d;

            // 3D Perspective Projection calculation onto 2D screen coordinate grids
            const scaleFactor = this.cameraFov / (this.cameraFov + z3d);
            const screenX = x3d * scaleFactor;
            const screenY = y3d * scaleFactor;

            target.setXY(screenX, screenY);

            // Dynamically scale sprite sizing down when winding around back surfaces
            const baseSize = target.size || 100;
            if (z3d > 0) {
                target.setSize(Math.max(5, baseSize * scaleFactor * 0.8));
            } else {
                target.setSize(baseSize * scaleFactor);
            }
        }

        isBehindGlobe(args, util) {
            const target = util.target;
            if (!target || typeof target._globe_z === 'undefined') return false;
            // If internal depth Z is greater than 0, it means it's rotated into the back hemisphere 
            return target._globe_z > 0;
        }

        getDistanceOnGlobe(args) {
            const lat1 = Number(args.LAT1) * Math.PI / 180;
            const lon1 = Number(args.LON1) * Math.PI / 180;
            const lat2 = Number(args.LAT2) * Math.PI / 180;
            const lon2 = Number(args.LON2) * Math.PI / 180;

            // Great-circle distance using Haversine formula mapping
            const dlat = lat2 - lat1;
            const dlon = lon2 - lon1;
            const a = Math.sin(dlat / 2) * Math.sin(dlat / 2) +
                      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dlon / 2) * Math.sin(dlon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            
            return this.globeRadius * c;
        }
    }

    Scratch.extensions.register(new Globe_Mod_Extension());
})(Scratch);
