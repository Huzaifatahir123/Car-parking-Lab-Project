import { Test, TestingModule } from '@nestjs/testing';
import { OperatorFacilitiesController } from './operator-facilities.controller.js';

describe('OperatorFacilitiesController', () => {
  let controller: OperatorFacilitiesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OperatorFacilitiesController],
    }).compile();

    controller = module.get<OperatorFacilitiesController>(OperatorFacilitiesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
