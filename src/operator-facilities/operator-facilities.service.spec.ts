import { Test, TestingModule } from '@nestjs/testing';
import { OperatorFacilitiesService } from './operator-facilities.service.js';

describe('OperatorFacilitiesService', () => {
  let service: OperatorFacilitiesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OperatorFacilitiesService],
    }).compile();

    service = module.get<OperatorFacilitiesService>(OperatorFacilitiesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
