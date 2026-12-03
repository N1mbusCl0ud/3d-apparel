/* Bootstrapper: creates the Model, the three Views and the Controller that wires them together.
   Run via any static server (ES modules need http://), e.g. `python3 -m http.server`. */
import {ApparelModel} from './model/ApparelModel.js';
import {GARMENTS,CATEGORIES} from './model/GarmentCatalog.js';
import {ThreeDView} from './view/ThreeDView.js';
import {Canvas2DView} from './view/Canvas2DView.js';
import {UIView} from './view/UIView.js';
import {ApparelController} from './controller/ApparelController.js';

const c2d=new Canvas2DView(document.getElementById('pattern'));
const three=new ThreeDView(document.getElementById('stage3d'),c2d.tex);
new ApparelController(new ApparelModel(),three,c2d,new UIView(GARMENTS,CATEGORIES),GARMENTS);
