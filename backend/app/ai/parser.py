import json
import logging
from pydantic import BaseModel
from typing import Type, TypeVar, Optional

T = TypeVar('T', bound=BaseModel)
logger = logging.getLogger("uvicorn.error")

def parse_json_response(raw_text: str, schema_class: Type[T]) -> Optional[T]:
    """
    Parse a raw LLM string containing JSON and validate it against the given schema class.
    Extracts JSON cleanly even if wrapped inside markdown code blocks.
    """
    try:
        cleaned = raw_text.strip()
        # Clean potential markdown wrappers
        if cleaned.startswith("```json"):
            cleaned = cleaned[7:]
        elif cleaned.startswith("```"):
            cleaned = cleaned[3:]
            
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
            
        cleaned = cleaned.strip()
        
        parsed_dict = json.loads(cleaned)
        return schema_class(**parsed_dict)
    except (json.JSONDecodeError, ValueError) as e:
        logger.error(f"JSON decode failed: {e}. Raw text: {raw_text}")
        return None
    except Exception as e:
        logger.error(f"Pydantic schema validation failed: {e}. Raw text: {raw_text}")
        return None
